using Microsoft.AspNetCore.Mvc;
using WorkingPrototypeApi.Services;

namespace WorkingPrototypeApi.Controllers;

[ApiController]
[Route("api/chat")]
public class ChatController(ChatService chat) : ControllerBase
{
    [HttpPost]
    public async Task<IActionResult> Send([FromBody] ChatRequest req, CancellationToken ct)
    {
        if (req.Messages is null || req.Messages.Count == 0)
            return BadRequest(new { message = "messages is required" });

        var reply = await chat.Send(req.Messages, ct);
        return Ok(new { message = reply });
    }
}
