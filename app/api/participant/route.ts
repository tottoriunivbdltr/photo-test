import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import {
  getPhotos,
  generateThreeQuestions,
  saveQuestions,
} from "@/lib/generateQuestions";

export async function POST() {
  try {
    // 参加者IDを発行
    const { data, error } = await supabaseAdmin
      .from("participant_ids")
      .insert({})
      .select("participant_id")
      .single();

    if (error) {
      console.error("Participant ID issue error:", error);

      return NextResponse.json(
        { error: "参加者IDの発行に失敗しました。" },
        { status: 500 }
      );
    }

    const participantId = data.participant_id;

    // 各カテゴリの問題を生成して保存
    for (const category of ["b", "r", "t"] as const) {
      const photos = await getPhotos(category);

      const questions = generateThreeQuestions(photos);

      await saveQuestions(participantId, category, questions);
    }

    return NextResponse.json({
      message: "Participant ID and questions generated",
      participantId,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "参加者IDまたは問題データの生成に失敗しました。" },
      { status: 500 }
    );
  }
}