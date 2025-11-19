import "dotenv/config";

const brightDataTriggerUrl = "https://api.brightdata.com/datasets/v3/trigger";
const webhookUrl = `${process.env.API_URL}/webhook`;

export const triggerYoutubeVideoScrape = async (url) => {
  const data = JSON.stringify({
    input: [
      {
        url: url,
        country: "",
        transcription_language: "",
      },
    ],
  });

  const response = await fetch(
    `${brightDataTriggerUrl}?dataset_id=gd_lk56epmy2i5g7lzu0k&endpoint=${webhookUrl}&format=json&uncompressed_webhook=true&include_errors=true`,

    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.BRIGHTDATA_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: data,
    }
  );
  // console.log("response", response);

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Error from Bright Data API:", errorText);
    throw new Error(
      `Bright Data API request failed with status ${response.status}: ${errorText}`
    );
  }

  const result = await response.json();
  console.log("Bright Data trigger result:", result);
  return result;
};

// triggerYoutubeVideoScrape("https://www.youtube.com/watch?v=fuhE6PYnRMc");
