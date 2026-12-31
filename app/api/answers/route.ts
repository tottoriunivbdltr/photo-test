
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

type AnswerRequest = {
  participantId: number;
  category: "b" | "r" | "t";
  minor: number;
  answerPhoto: string | null;
  answerTime: number;
};

export async function POST(request: Request) {
  try {
    const body: AnswerRequest = await request.json();

    const {
      participantId,
      category,
      minor,
      answerPhoto,
      answerTime,
    } = body;

    if (
      !participantId ||
      !["b", "r", "t"].includes(category) ||
      ![1, 2, 3].includes(minor) ||
      typeof answerTime !== "number" ||
      !Number.isFinite(answerTime) ||
      answerTime < 0
    ) {
      return NextResponse.json(
        { error: "Invalid request data" },
        { status: 400 }
      );
    }

    const tableName = `participantid_questiondata_${category}`;

    const answerColumn = `q${minor}_answer_photo`;
    const correctColumn = `q${minor}_correct_photo`;
    const timeColumn = `q${minor}_answer_time`;

    const { data, error } = await supabaseAdmin
      .from(tableName)
      .select(correctColumn)
      .eq("participant_id", participantId)
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: "Correct answer data not found" },
        { status: 404 }
      );
    }

    const rawData = data as unknown as Record<string, string | null>;
    const correctPhoto = rawData[correctColumn];

    const isCorrect =
      answerPhoto === null
        ? correctPhoto === null || correctPhoto === "none"
        : answerPhoto === correctPhoto;

    const { error: updateError } = await supabaseAdmin
      .from(tableName)
      .update({
        [answerColumn]: answerPhoto ?? "none",
        [timeColumn]: answerTime,
      })
      .eq("participant_id", participantId);

    if (updateError) {
      console.error(updateError);

      return NextResponse.json(
        { error: "Failed to save answer" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Answer saved successfully",
      isCorrect,
      answerTime,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 }
    );
  }
}
