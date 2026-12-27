"""A read-only LangChain tool boundary, using synthetic records and no model."""
from langchain.tools import tool
from pydantic import BaseModel, ConfigDict, Field

class Lookup(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    order_id: int = Field(gt=0)

def tools_for(customer_id: str):
    # In a real service this value comes from the authenticated session.
    receipts = {("mina", 42): "accepted", ("ali", 43): "delivered"}

    @tool(args_schema=Lookup)
    def delivery_status(order_id: int) -> str:
        """Read the current customer's delivery status for one positive order ID."""
        return receipts.get((customer_id, order_id), "unavailable")

    return delivery_status

def evidence(restaurant, subject, day, policies):
    # ISO calendar dates. The end day is exclusive.
    eligible = [row for row in policies if row["restaurant"] == restaurant
                and row["subject"] == subject and row["start"] <= day < row["end"]]
    if len(eligible) != 1:
        return {"decision": "review"}
    policy = eligible[0]
    return {"decision": "quote", "source": policy["id"], "text": policy["text"]}

if __name__ == "__main__":
    print(tools_for("mina").invoke({"order_id": 42}))
