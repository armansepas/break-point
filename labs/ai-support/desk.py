"""Run with Python 3.13 and LangChain 1.7.1. No remote calls."""
from langchain_core.language_models.fake_chat_models import GenericFakeChatModel
from langchain_core.messages import AIMessage, HumanMessage
from langchain.agents import create_agent
from langgraph.checkpoint.memory import InMemorySaver
from pydantic import BaseModel, ConfigDict, PositiveInt, ValidationError
from typing import Literal

class Ticket(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid")
    intent: Literal["status", "review"]
    order: PositiveInt | None

def route(message, owned):
    try:
        ticket = Ticket.model_validate_json(message.content)
    except ValidationError:
        return "review"
    if ticket.intent == "review":
        return "review"
    if ticket.order is None:
        return "ask"
    return owned.get(ticket.order, "unavailable")

cases = [
    ('{"intent":"status","order":null}', "ask"),
    ('{"intent":"status","order":42}', "accepted"),
    ('{"intent":"status","order":43}', "unavailable"),
    ('{"intent":"refund","order":42}', "review"),
    ('{"intent":"status","order":"42"}', "review"),
]
model = GenericFakeChatModel(messages=iter(AIMessage(content=x) for x, _ in cases))
for _, expected in cases:
    message = model.invoke([HumanMessage(content="Track my meal")])
    actual = route(message, {42: "accepted"})
    assert actual == expected
    print(actual)

agent = create_agent(
    model=GenericFakeChatModel(messages=iter(["Which order?", "Hello", "Accepted"])),
    tools=[], checkpointer=InMemorySaver(),
)
def turn(thread, text):
    return agent.invoke(
        {"messages": [HumanMessage(content=text)]},
        {"configurable": {"thread_id": thread}},
    )["messages"]

assert len(turn("a", "My order?")) == 2
assert len(turn("b", "Hi")) == 2
assert len(turn("a", "42")) == 4
