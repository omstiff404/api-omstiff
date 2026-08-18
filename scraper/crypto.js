import axios from "axios";
export async function cryptoPrice(ids = "bitcoin,ethereum,solana") {
  const { data } = await axios.get(
    `https://api.coingecko.com/api/v3/simple/price`,
    {
      timeout: 15000,
      params: {
        ids,
        vs_currencies: "usd,idr",
        include_24hr_change: "true",
      },
    }
  );
  return data;
}
export default cryptoPrice;
