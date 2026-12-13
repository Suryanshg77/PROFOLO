import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      companyName,
      period,
      netRevenue,
      contributionProfit,
      contributionMarginPct,
      topDriver
    } = body || {};

    const deterministic = `${companyName || "NOVA LIVING"} generated ${netRevenue || "N/A"} in net revenue during ${period || "the active period"}, with contribution profit of ${contributionProfit || "N/A"} (${contributionMarginPct ?? 0}% contribution margin). The primary variance driver versus the prior period was ${topDriver || "discount depth and marketing allocation"}. Management should prioritize discount discipline and marketing reallocation away from negative-contribution SKUs.`;

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ mode: "deterministic", narrative: deterministic });
    }

    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content:
              "You are a commercial finance analyst. Summarize only the exact figures provided into 3 concise sentences. Do not invent any numbers."
          },
          { role: "user", content: JSON.stringify(body) }
        ]
      })
    });

    if (!res.ok) {
      return NextResponse.json({
        mode: "deterministic_fallback",
        narrative: deterministic
      });
    }
    const json = await res.json();
    return NextResponse.json({
      mode: "ai_assisted",
      narrative: json?.choices?.[0]?.message?.content?.trim() || deterministic
    });
  } catch {
    return NextResponse.json(
      { error: "PROFOLO narrative synthesis failed" },
      { status: 500 }
    );
  }
}