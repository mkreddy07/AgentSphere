
// The only server code: checks the login, adds the secret key, forwards to OpenRouter.

// Remove unwanted spaces and quotation marks from environment variable values.
const cleanEnvironmentValue = environmentValue =>
  (environmentValue || "").replace(/^[\s"']+|[\s"',]+$/g, "");


export default async function handler(request, response) {

  try {

    // Allow only POST requests.
    if (request.method !== "POST") {
      return response.status(405).json({
        error: "POST only"
      });
    }


    // Read and clean environment variables.
    const SUPABASE_URL =
      cleanEnvironmentValue(process.env.SUPABASE_URL);

    const SUPABASE_ANON_KEY =
      cleanEnvironmentValue(process.env.SUPABASE_ANON_KEY);

    const OPENROUTER_API_KEY =
      cleanEnvironmentValue(process.env.OPENROUTER_API_KEY);


    // Identify missing environment variables.
    const missingEnvironmentVariables = Object.entries({
      SUPABASE_URL,
      SUPABASE_ANON_KEY,
      OPENROUTER_API_KEY
    })
      .filter(([, environmentValue]) => !environmentValue)
      .map(([environmentVariableName]) => environmentVariableName);


    if (missingEnvironmentVariables.length) {
      return response.status(500).json({
        error:
          "Missing env vars: " +
          missingEnvironmentVariables.join(", ")
      });
    }


    // Verify the user's authentication with Supabase.
    const authenticationResponse = await fetch(
      `${SUPABASE_URL}/auth/v1/user`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,

          Authorization: request.headers.authorization || ""
        }
      }
    );


    if (!authenticationResponse.ok) {
      return response.status(401).json({
        error: "Please sign in again"
      });
    }


    // Extract request details sent by the frontend.
    const {
      type: requestType,
      model: modelName,
      messages,
      tools,
      input
    } = request.body || {};


    // Allow only free OpenRouter models.
    if (!String(modelName).endsWith(":free")) {
      return response.status(400).json({
        error: "Only free models are allowed"
      });
    }


    // Identify whether the request is for embeddings.
    const isEmbeddingRequest = requestType === "embed";


    // Forward the request to the appropriate OpenRouter endpoint.
    const openRouterResponse = await fetch(
      `https://openrouter.ai/api/v1/${
        isEmbeddingRequest ? "embeddings" : "chat/completions"
      }`,
      {

        method: "POST",

        headers: {
          Authorization: `Bearer ${OPENROUTER_API_KEY}`,

          "Content-Type": "application/json"
        },

        body: JSON.stringify(

          isEmbeddingRequest

            ? {
                model: modelName,
                input
              }

            : {
                model: modelName,
                messages,
                tools,
                max_tokens: 1500,
                reasoning: {
                  enabled: false
                }
              }

        )

      }
    );


    // Read the response returned by OpenRouter.
    const openRouterResponseBody = await openRouterResponse.text();

    let responseData;


    // Convert the response body into JSON.
    try {

      responseData = JSON.parse(openRouterResponseBody);

    } catch {

      responseData = {
        error:
          "OpenRouter replied (" +
          openRouterResponse.status +
          "): " +
          openRouterResponseBody.slice(0, 300)
      };

    }


    // Send the OpenRouter response back to the frontend.
    response.status(openRouterResponse.status).json(responseData);


  } catch (error) {

    // Handle unexpected server errors.
    response.status(500).json({
      error: "Server error: " + error.message
    });

  }

}
