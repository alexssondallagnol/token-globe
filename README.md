# token-globe

An animated backdrop for the **Claude Code desktop app**:

- 🌍 A slowly rotating tech globe on the right: continents drawn as glowing dots, pulsing city nodes and light routes arcing between them, with little coral pixel robots hopping along the routes.
- 📊 A compact **token usage monitor** above the globe, in Anthropic colors: context window %, tokens in use, **session (5-hour) and weekly usage %** with the time left until each resets, conversation total and output tokens. It refreshes at the end of every turn and every 10 seconds.
- 🪄 A small Claude-style robot on the left, waving a magic wand and casting sparkles toward the conversation.

The app keeps its own colors and fonts; only the background changes. Everything is pure SVG + CSS, with no images, fonts or network calls.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install token-globe --marketplace alexssondallagnol/token-globe
```

Answer `y` to add the marketplace, then press Enter to install it for your user.

From a shell:

```
claude plugin install token-globe --marketplace alexssondallagnol/token-globe
```

In the desktop app, where `/plugin` does not run: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `alexssondallagnol/token-globe`, then **Add plugin**.

New sessions open with the globe in the background. The backdrop is drawn by the desktop app (and mobile); the terminal shows no backdrop.

## Customize

Edit the constants at the top of the files in `hooks/`:

- `scene.js`: globe colors, rotation period, number of robots, dot density.
- `hud.js`: monitor position and size, robot position and size.

## License

MIT
