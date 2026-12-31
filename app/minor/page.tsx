
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function MinorPage() {
  const router = useRouter();

  const [answeredMinors, setAnsweredMinors] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function fetchAnsweredMinors() {
      try {
        const participantId = sessionStorage.getItem("participantId");
        const category = sessionStorage.getItem("category");

        if (!participantId || !category) {
          setErrorMessage("回答者情報が見つかりません。");
          return;
        }

        const query = new URLSearchParams({
          participantId,
          category,
        });

        const response = await fetch(`/api/answered-minors?${query}`);
        const data = await response.json();

        if (!response.ok) {
          setErrorMessage(
            data.error || "回答状況の取得に失敗しました。"
          );
          return;
        }

        setAnsweredMinors(data.answeredMinors);
      } catch (error) {
        console.error(error);
        setErrorMessage("回答状況の取得中にエラーが発生しました。");
      } finally {
        setLoading(false);
      }
    }

    fetchAnsweredMinors();
  }, []);

  function handleQuestionClick(minor: number) {
    if (answeredMinors.includes(minor)) return;

    sessionStorage.setItem("minor", String(minor));
    router.push("/question");
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white text-gray-900">
        <p>回答状況を読み込み中...</p>
      </main>
    );
  }

  if (errorMessage) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white text-gray-900">
        <p>{errorMessage}</p>
        <button
          type="button"
          onClick={() => router.push("/major")}
          className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white"
        >
          戻る
        </button>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white px-6 py-12 text-gray-900">
      <div className="w-full max-w-xl space-y-10">
        {/* ページタイトル */}
        <h1 className="text-center text-3xl font-bold">
          小問選択
        </h1>

        {/* 問題選択ボタン */}
        <div className="flex w-full flex-col gap-4">
          {[1, 2, 3].map((minor) => {
            const answered = answeredMinors.includes(minor);

            return (
              <button
                key={minor}
                type="button"
                disabled={answered}
                onClick={() => handleQuestionClick(minor)}
                className={`w-full rounded-lg px-6 py-4 text-lg font-semibold text-white transition ${
                  answered
                    ? "cursor-not-allowed bg-gray-400"
                    : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                {`問題${minor}${answered ? "（回答済み）" : ""}`}
              </button>
            );
          })}
        </div>
      </div>
    </main>
  );
}
