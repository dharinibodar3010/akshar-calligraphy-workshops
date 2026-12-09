
import { graphql } from "graphql";
import { schema, root } from "../../lib/schema";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Only POST method is allowed."
    });
  }

  try {
    const { query, variables } = req.body;

    const result = await graphql({
      schema,
      source: query,
      rootValue: root,
      variableValues: variables
    });

    return res.status(200).json(result);

  } catch (error) {
    return res.status(500).json({
      errors: [{ message: error.message }]
    });
  }
}
