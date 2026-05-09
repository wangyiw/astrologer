from openai import AsyncOpenAI, APIError, APIConnectionError, APITimeoutError

from setting import settings

_client: AsyncOpenAI | None = None


def get_llm_client() -> AsyncOpenAI:
    global _client
    if _client is None:
        _client = AsyncOpenAI(
            base_url=settings.LLM_URL or "https://api.openai.com/v1",
            api_key=settings.LLM_API_KEY or "sk-placeholder",
            timeout=60.0,
            max_retries=1,
        )
    return _client


async def chat(messages: list[dict], model: str = "", stream: bool = False):
    client = get_llm_client()
    return await client.chat.completions.create(
        model=model or settings.LLM_MODEL,
        messages=messages,
        stream=stream,
        max_tokens=4096,
        temperature=0.7,
    )


async def chat_stream(messages: list[dict], model: str = ""):
    client = get_llm_client()
    try:
        return await client.chat.completions.create(
            model=model or settings.LLM_MODEL,
            messages=messages,
            stream=True,
            max_tokens=4096,
            temperature=0.7,
            stream_options={"include_usage": True},
        )
    except APIConnectionError as e:
        raise ConnectionError(f"无法连接到 AI 服务，请检查网络和 LLM_URL 配置: {e}")
    except APITimeoutError:
        raise TimeoutError("AI 服务响应超时，请稍后重试")
    except APIError as e:
        raise RuntimeError(f"AI 服务返回错误: {e}")
