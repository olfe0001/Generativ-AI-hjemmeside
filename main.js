const fields = [
    "#apiKey", "#myTeam", "#opponent", "#score",
    "#events", "#teamInfo", "#nextMatch"
];

const loadData = () => {
    fields.forEach(sel => {
        const el = document.querySelector(sel);
        const saved = localStorage.getItem(sel);
        if (saved !== null) el.value = saved;

        el.addEventListener("input", () => {
            localStorage.setItem(sel, el.value);
        });
    });

    const savedSide = localStorage.getItem("side");
    if (savedSide) {
        document.querySelectorAll("input[name='side']").forEach(r => {
            r.checked = r.value === savedSide;
        });
    }

    document.querySelectorAll("input[name='side']").forEach(r => {
        r.addEventListener("change", () => {
            if (r.checked) localStorage.setItem("side", r.value);
        });
    });
};

window.addEventListener("DOMContentLoaded", loadData);

const callMistral = async (key, prompt) => {
    const res = await fetch("https://api.mistral.ai/v1/chat/completions", {
        method: "POST",
        headers: {
            Authorization: "Bearer " + key,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            model: "open-mistral-nemo-2407",
            messages: [
                { role: "system", content: "Skriv et levende og humoristisk kampreferat uden emojis."},
                { role: "user", content: prompt }
            ],
            temperature: 0.8
        })
    });

    const data = await res.json();
    return data.choices[0].message.content;
};

document.querySelector("#generate").addEventListener("click", async () => {
    const key = document.querySelector("#apiKey").value.trim();
    if (!key) return alert("Indtast API key");

    const prompt = `
Lav et kampreferat til sociale medier for ${document.querySelector("#myTeam").value}.
Mit hold er ${document.querySelector("input[name='side']:checked").value} mod ${document.querySelector("#opponent").value}.
Slutresultat: ${document.querySelector("#score").value}

Hændelser:
${document.querySelector("#events").value}

Info om holdet:
${document.querySelector("#teamInfo").value}

Næste kamp:
${document.querySelector("#nextMatch").value}
`;

    const loading = document.querySelector("#loading");
    const output = document.querySelector("#output");
    const copyBtn = document.querySelector("#copy");

    output.value = "";
    loading.classList.remove("hidden");
    copyBtn.classList.add("hidden");

    try {
        const text = await callMistral(key, prompt);
        output.value = text;
        copyBtn.classList.remove("hidden");
    } catch (e) {
        output.value = "Fejl: " + e.message;
    }

    loading.classList.add("hidden");
});

document.querySelector("#copy").addEventListener("click", () => {
    const output = document.querySelector("#output");
    output.select();
    document.execCommand("copy");
});