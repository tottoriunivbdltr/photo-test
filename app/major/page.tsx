
"use client";

import { useRouter } from "next/navigation";

export default function MajorPage() {
  const router = useRouter();
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white px-6 py-12 text-gray-900">
      <div className="w-full max-w-xl space-y-10">

        {/* ページタイトル */}
        <h1 className="text-center text-3xl font-bold">
          大問選択
        </h1>

        {/* 説明 */}
        <section className="rounded-lg border border-gray-300 bg-gray-50 p-6">
          <ul className="list-disc space-y-2 pl-6 text-base leading-relaxed">
            <li>
              どの問題から挑戦しても問題ありません。
            </li>
            <li>
              この画面の時はブラウザを閉じても構いませんが、問題を解いている途中でのブラウザバックはしないでください。
            </li>
          </ul>
        </section>

        {/* 問題選択ボタン */}
        <div className="flex w-full flex-col gap-4">
          <button
            type="button"
            onClick={() => {
              sessionStorage.setItem("category", "b");
              router.push("/minor");
            }}
            className="w-full rounded-lg bg-blue-600 px-6 py-4 text-lg font-semibold text-white transition hover:bg-blue-700"
          >
            問題（背中）
          </button>

          <button
            type="button"
            onClick={() => {
              sessionStorage.setItem("category", "r");
              router.push("/minor");
            }}
            className="w-full rounded-lg bg-blue-600 px-6 py-4 text-lg font-semibold text-white transition hover:bg-blue-700"
          >
            問題（側面）
          </button>

          <button
            type="button"
            onClick={() => {
              sessionStorage.setItem("category", "t");
              router.push("/minor");
            }}
            className="w-full rounded-lg bg-blue-600 px-6 py-4 text-lg font-semibold text-white transition hover:bg-blue-700"
          >
            問題（脚）
          </button>
        </div>

      </div>
    </main>
  );
}
