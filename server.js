const fs = require("fs");
const express = require("express");
const {
  Client,
  GatewayIntentBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} = require("discord.js");

const app = express();
app.use(express.json());
app.use(express.static(__dirname)); // serves reviews.html

const PORT = 3000;
const REVIEWS_FILE = "./approved.json";

// create file if missing
if (!fs.existsSync(REVIEWS_FILE)) {
  fs.writeFileSync(REVIEWS_FILE, "[]");
}

/* ================= DISCORD BOT ================= */

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

client.login("YOUR_DISCORD_BOT_TOKEN");

/* ================= ROUTES ================= */

// submit review
app.post("/submit-review", async (req, res) => {
  const { name, rating, message } = req.body;
  if (!name || !rating || !message) return res.sendStatus(400);

  const id = Date.now().toString();

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`approve_${id}`)
      .setLabel("Approve")
      .setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId(`decline_${id}`)
      .setLabel("Decline")
      .setStyle(ButtonStyle.Danger)
  );

  const channel = await client.channels.fetch("DISCORD_CHANNEL_ID");

  await channel.send({
    embeds: [{
      title: "📝 New Review Submitted",
      color: 0xF5C542,
      fields: [
        { name: "Name", value: name, inline: true },
        { name: "Rating", value: "★".repeat(rating), inline: true },
        { name: "Review", value: message }
      ]
    }],
    components: [row]
  });

  res.sendStatus(200);
});

// get approved reviews
app.get("/reviews", (req, res) => {
  const data = JSON.parse(fs.readFileSync(REVIEWS_FILE));
  res.json(data);
});

/* ================= BUTTON HANDLER ================= */

client.on("interactionCreate", async interaction => {
  if (!interaction.isButton()) return;

  const [action, id] = interaction.customId.split("_");

  if (action === "approve") {
    const reviews = JSON.parse(fs.readFileSync(REVIEWS_FILE));

    reviews.push({
      id,
      name: interaction.message.embeds[0].fields[0].value,
      rating: interaction.message.embeds[0].fields[1].value.replace(/[^★]/g, "").length,
      message: interaction.message.embeds[0].fields[2].value,
      date: new Date()
    });

    fs.writeFileSync(REVIEWS_FILE, JSON.stringify(reviews, null, 2));
    await interaction.reply({ content: "✅ Review approved", ephemeral: true });
  }

  if (action === "decline") {
    await interaction.reply({ content: "❌ Review declined", ephemeral: true });
  }
});

/* ================= START SERVER ================= */

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
