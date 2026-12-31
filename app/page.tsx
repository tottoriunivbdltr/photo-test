
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const handleLogin = () => {
    sessionStorage.setItem("participantId", participantId.trim());
    router.push("/major");
  };
  const [participantId, setParticipantId] = useState("");

  const isParticipantIdEntered = participantId.trim() !== "";

  const handleNewParticipant = async () => {
    try {
      const response = await fetch("/api/participant", {
        method: "POST",
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "参加者IDの発行に失敗しました。");
        return;
      }

      setParticipantId(String(data.participantId));
    } catch (error) {
      console.error(error);
      alert("サーバーとの通信に失敗しました。");
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white px-6 py-12 text-gray-900">
      <div className="w-full max-w-xl space-y-10">

        {/* タイトル */}
        <h1 className="text-center text-3xl font-bold leading-relaxed">
          トノサマガエル写真識別テスト1
        </h1>

        {/* 注意書き */}
        <section className="rounded-lg border border-gray-300 bg-gray-50 p-6">
          <h2 className="mb-4 text-lg font-semibold">
            注意
          </h2>

          <ul className="list-disc space-y-2 pl-6 text-base leading-relaxed">
            <li>
              初めて参加する際は「新規参加」を押してID(数字)を発行してください。
            </li>
            <li>
              発行されたIDはログインする際に使いますのでスクリーンショットなどで記録しておいてください。
            </li>
            <li>
              一度参加したことがある人は、IDを入力しログインしてください。
            </li>
          </ul>
        </section>

        {/* 新規参加ボタン */}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={handleNewParticipant}
            className="w-full rounded-lg bg-blue-600 px-6 py-4 text-lg font-semibold text-white transition hover:bg-blue-700"
          >
            新規参加
          </button>
        </div>

        {/* 参加者ID入力 */}
        <section className="space-y-4">
          <label
            htmlFor="participantId"
            className="block text-lg font-semibold"
          >
            参加者ID
          </label>

          <input
            id="participantId"
            type="text"
            value={participantId}
            onChange={(e) => setParticipantId(e.target.value)}
            placeholder="参加者IDを入力してください"
            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
          />

          {/* ログインボタン */}
          <button
            type="button"
            onClick={handleLogin}
            disabled={!isParticipantIdEntered}
            className={`w-full rounded-lg px-6 py-4 text-lg font-semibold text-white transition ${
              isParticipantIdEntered
                ? "bg-green-600 hover:bg-green-700"
                : "cursor-not-allowed bg-gray-300 text-gray-500"
            }`}
          >
            ログイン
          </button>
        </section>

      </div>
    </main>
  );
}
