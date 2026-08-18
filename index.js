import app from "./app.js";

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`\n  ███████╗████████╗██╗███████╗███████╗`);
  console.log(`  ██╔════╝╚══██╔══╝██║██╔════╝██╔════╝`);
  console.log(`  ███████╗   ██║   ██║█████╗  █████╗  `);
  console.log(`  ╚════██║   ██║   ██║██╔══╝  ██╔══╝  `);
  console.log(`  ███████║   ██║   ██║██║     ██║     `);
  console.log(`  ╚══════╝   ╚═╝   ╚═╝╚═╝     ╚═╝     `);
  console.log(`\n  TOTEMO API running at http://localhost:${PORT}`);
  console.log(`  Docs & playground → http://localhost:${PORT}\n`);
});
