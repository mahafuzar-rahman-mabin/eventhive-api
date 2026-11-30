import { app } from "./app";
import { initDB } from "./config/db";
import env from "./config/env";

app.listen(env.port, () => {
  initDB();
  console.log(`Example app listening on port ${env.port}`);
});
