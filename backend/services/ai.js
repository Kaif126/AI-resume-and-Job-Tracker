async function askAI(prompt, schema) {
  const body = { model: process.env.GEMINI_MODEL, input: prompt };

  if (schema) {
    body.response_format = { type: 'text', mime_type: 'application/json', schema };
  }

  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST',
    headers: {
      'x-goog-api-key': process.env.GEMINI_API_KEY,
      'Content-Type': 'application/json',
      'Api-Revision': '2026-05-20',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw new Error('AI request failed with status ' + res.status);
  }

  const data = await res.json();
  const step = data.steps.find((s) => s.type === 'model_output');
  return step.content[0].text;
}

module.exports = { askAI };