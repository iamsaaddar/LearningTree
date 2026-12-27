import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createGeminiClient } from '@/lib/gemini-client';
import {
  GENERATED_TREE_RESPONSE_SCHEMA,
  LEARNING_TREE_SYSTEM_INSTRUCTION,
  MAX_OUTLINE_LENGTH,
  MAX_PAST_PAPERS_LENGTH,
  MIN_OUTLINE_LENGTH,
  normalizeGeneratedTree,
  rawGeneratedTreeSchema,
} from '@/lib/gemini-schema';

export const runtime = 'nodejs';

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const UPSTREAM_TIMEOUT_MS = 30000;

const requestSchema = z.object({
  outline: z.string({ error: 'Outline text is required.' }),
  subjectTitle: z.string().max(120).optional(),
  pastPapersText: z.string().optional(),
});

function getErrorStatusAndCode(error: unknown): {
  status?: number;
  message: string;
} {
  if (error && typeof error === 'object') {
    const errObj = error as {
      status?: number;
      statusCode?: number;
      message?: string;
      error?: { code?: number; status?: string; message?: string };
    };
    const status = errObj.status ?? errObj.statusCode ?? errObj.error?.code;
    const message =
      errObj.message ?? errObj.error?.message ?? 'Unexpected upstream error.';
    return { status, message };
  }
  return { message: String(error) };
}

function isRetryableError(status?: number, message?: string): boolean {
  if (status && (status === 500 || status === 502 || status === 503 || status === 504)) {
    return true;
  }
  const lower = (message ?? '').toLowerCase();
  return lower.includes('timeout') || lower.includes('network') || lower.includes('econnreset');
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: 'Request body must be valid JSON.' },
      { status: 400 }
    );
  }

  const parsedRequest = requestSchema.safeParse(body);
  if (!parsedRequest.success) {
    return NextResponse.json(
      { error: 'Please provide outline text to generate a tree.' },
      { status: 400 }
    );
  }

  const trimmedOutline = parsedRequest.data.outline.trim();
  const subjectTitle = parsedRequest.data.subjectTitle?.trim() || undefined;
  const trimmedPastPapers = parsedRequest.data.pastPapersText?.trim() || '';

  if (trimmedOutline.length < MIN_OUTLINE_LENGTH) {
    return NextResponse.json(
      {
        error: `Outline is too short. Please paste at least ${MIN_OUTLINE_LENGTH} characters of topics or syllabus text.`,
      },
      { status: 400 }
    );
  }

  if (trimmedOutline.length > MAX_OUTLINE_LENGTH) {
    return NextResponse.json(
      {
        error: `Outline is too long (${trimmedOutline.length.toLocaleString()} characters). Please trim it to under ${MAX_OUTLINE_LENGTH.toLocaleString()} characters (for example, one course syllabus or module list).`,
      },
      { status: 400 }
    );
  }

  if (trimmedPastPapers.length > MAX_PAST_PAPERS_LENGTH) {
    return NextResponse.json(
      {
        error: `Past papers / priority text is too long (${trimmedPastPapers.length.toLocaleString()} characters). Please trim it to under ${MAX_PAST_PAPERS_LENGTH.toLocaleString()} characters.`,
      },
      { status: 400 }
    );
  }

  let ai;
  try {
    ai = createGeminiClient();
  } catch {
    return NextResponse.json(
      {
        error:
          'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets (or your hosting environment variables) and try again.',
      },
      { status: 503 }
    );
  }

  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;

  const promptSections: string[] = [];
  if (subjectTitle) {
    promptSections.push(`Preferred subject title: ${subjectTitle}`);
  }
  promptSections.push(`Raw outline:\n${trimmedOutline}`);
  if (trimmedPastPapers.length > 0) {
    promptSections.push(
      `Past papers / priority topics (use ONLY to weight importance and ordering of matching outline topics — do NOT add any new nodes from this section):\n${trimmedPastPapers}`
    );
  }
  const userPrompt = promptSections.join('\n\n');

  let outputText = '';
  const maxAttempts = 2;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    try {
      const interaction = await Promise.race([
        ai.interactions.create({
          model,
          input: userPrompt,
          system_instruction: LEARNING_TREE_SYSTEM_INSTRUCTION,
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: GENERATED_TREE_RESPONSE_SCHEMA,
          },
        }),
        new Promise<never>((_, reject) => {
          timeoutId = setTimeout(
            () => reject(new Error('UPSTREAM_TIMEOUT')),
            UPSTREAM_TIMEOUT_MS
          );
        }),
      ]);

      outputText = interaction.output_text?.trim() ?? '';
      break;
    } catch (error) {
      const { status, message } = getErrorStatusAndCode(error);
      const lower = message.toLowerCase();

      if (message === 'UPSTREAM_TIMEOUT') {
        if (attempt < maxAttempts) {
          continue;
        }
        return NextResponse.json(
          {
            error:
              'The AI took too long to respond while organizing your outline. Please try again.',
          },
          { status: 504 }
        );
      }

      if (
        status === 403 ||
        lower.includes('permission_denied') ||
        lower.includes('api_key_invalid') ||
        lower.includes('invalid api key')
      ) {
        return NextResponse.json(
          {
            error:
              'API key was rejected by Gemini. Please verify your key in the Settings > Secrets panel.',
          },
          { status: 403 }
        );
      }

      if (status === 429 || lower.includes('resource_exhausted') || lower.includes('quota')) {
        return NextResponse.json(
          {
            error:
              'Gemini API rate limit or quota reached. Please wait a moment and try again, or check your billing quota in Settings > Secrets.',
          },
          { status: 429 }
        );
      }

      if (status === 404 || lower.includes('not_found') || lower.includes('model not found')) {
        return NextResponse.json(
          {
            error: `Gemini model "${model}" was not found or is unavailable for this API key. Set GEMINI_MODEL to a model your key supports and try again.`,
          },
          { status: 400 }
        );
      }

      if (attempt < maxAttempts && isRetryableError(status, message)) {
        await new Promise((resolve) => setTimeout(resolve, 600));
        continue;
      }

      console.error('[generate-tree] Upstream Gemini error:', { status, model, message });
      return NextResponse.json(
        {
          error: 'Could not generate a tree right now. Please try again shortly.',
        },
        { status: 502 }
      );
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
  }

  if (!outputText) {
    return NextResponse.json(
      {
        error: 'The AI returned an empty response. Please try refining your outline.',
      },
      { status: 502 }
    );
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(outputText);
  } catch {
    console.error('[generate-tree] Failed to parse JSON from model output');
    return NextResponse.json(
      {
        error:
          'The AI returned malformed JSON. Please retry generating the outline.',
      },
      { status: 502 }
    );
  }

  const validated = rawGeneratedTreeSchema.safeParse(parsedJson);
  if (!validated.success) {
    console.error(
      '[generate-tree] Schema validation failed:',
      validated.error.issues.slice(0, 5)
    );
    return NextResponse.json(
      {
        error:
          'The generated structure did not match the LearningTree format. Please retry with a clearer topic outline.',
      },
      { status: 502 }
    );
  }

  const tree = normalizeGeneratedTree(validated.data, subjectTitle);
  return NextResponse.json({ tree }, { status: 200 });
}
