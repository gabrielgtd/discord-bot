import {
  Client,
  GatewayIntentBits,
} from "discord.js";
import { logger } from "../lib/logger";
import { botConfig } from "./config";
import { registerReadyEvent } from "./events/ready";
import { registerMessageCreateEvent } from "./events/messageCreate";
import { registerInteractionCreateEvent } from "./events/interactionCreate";
import { registerGuildMemberRemoveEvent } from "./events/guildMemberRemove";

export function startBot() {
  if (!botConfig.token) {
    logger.warn(
      "DISCORD_TOKEN não configurado — bot Discord não será iniciado",
    );
    return;
  }

  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.GuildMembers,
      GatewayIntentBits.MessageContent,
    ],
  });

  client.on("error", (err) => {
    logger.error({ err }, "Erro no cliente Discord");
  });

  registerReadyEvent(client);
  registerMessageCreateEvent(client);
  registerInteractionCreateEvent(client);
  registerGuildMemberRemoveEvent(client);

  client.login(botConfig.token).catch((err: Error) => {
    if (err.message.includes("disallowed intents")) {
      logger.error(
        "⚠️  AÇÃO NECESSÁRIA: Ative os Privileged Intents no portal do Discord!\n" +
        "   1. Acesse https://discord.com/developers/applications\n" +
        "   2. Selecione seu bot → aba 'Bot'\n" +
        "   3. Ative 'Server Members Intent' e 'Message Content Intent'\n" +
        "   4. Salve e reinicie o servidor",
      );
    } else {
      logger.error({ err }, "Falha ao fazer login no Discord");
    }
  });

  return client;
}
