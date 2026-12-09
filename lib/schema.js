
import { buildSchema } from "graphql";
import { items } from "../data/items";

const schema = buildSchema(`
  type Item {
    id: ID!
    title: String!
    date: String!
    type: String!
    rule: String!
    places: Int!
  }

  type Quote {
    base: Float!
    discount: Float!
    fee: Float!
    total: Float!
  }

  type Query {
    items: [Item!]!
    item(id: ID!): Item
    quote(itemId: ID!, people: Int!, option: Boolean!): Quote!
  }
`);

const root = {
  items: () => {
    return items;
  },

  item: ({ id }) => {
    return items.find((item) => item.id === id) || null;
  },

  quote: ({ itemId, people, option }) => {
    if (people < 1 || people > 6 || !Number.isInteger(people)) {
      throw new Error("At most 6 people in one booking.");
    }

    const selectedItem = items.find((item) => item.id === itemId);

    if (!selectedItem) {
      throw new Error("Workshop not found.");
    }

    let base = selectedItem.price * people;
    let discount = 0;
    let fee = 0;

    // Brush lettering: 10% discount for 3 or more people
    if (selectedItem.type === "Brush lettering" && people >= 3) {
      discount = base * 0.10;
    }

    // Kids lettering: Every 4th person is free
    if (selectedItem.type === "Kids lettering") {
      const freePeople = Math.floor(people / 4);
      discount = freePeople * selectedItem.price;
    }

    // Pen kit: Rs. 250 per person after discount
    if (option === true) {
      fee = people * 250;
    }

    const total = base - discount + fee;

    return {
      base,
      discount,
      fee,
      total
    };
  }
};

export { schema, root };
