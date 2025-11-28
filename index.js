const fs = require("fs");
const axios = require("axios");
require("dotenv").config();

const webhook = process.env.BITRIX_WEBHOOK_URL;

async function fetchCompanies(max = 10000) {
  const result = [];
  let start = 0;

  while (result.length < max) {
    const { data } = await axios.post(
      `${webhook}crm.company.list.json`,
      {
        order: { ID: "ASC" },
        filter: {},
        select: ["*", "UF_*"],
        start,
      }
    );

    if (data.error) throw new Error(`${data.error}: ${data.error_description}`);

    const batch = data.result ?? [];
    if (!batch.length) {
      console.log("Больше записей нет.");
      break;
    }

    result.push(...batch);
    console.log(`Собрано ${result.length}`);

    if (!("next" in data)) break;
    start = data.next;
  }

  return result.slice(0, max);
}

(async () => {
  try {
    const companies = await fetchCompanies(10000);
    fs.writeFileSync("companies.json", JSON.stringify(companies, null, 2));
  } catch (err) {
    console.error("Ошибка:", err.message);
    process.exit(1);
  }
})();