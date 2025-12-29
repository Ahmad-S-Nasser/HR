//using Application.AI.Commands.ForwardAudio;
//using MediatR;
//using Microsoft.AspNetCore.SignalR;
//using System.Text;
//using System.Text.Json;

//public class AudioHub : Hub
//{
//    private readonly IMediator _mediator;
//    private const int SampleRate = 16000; // samples per second
//    private const short BitsPerSample = 16;
//    private const short Channels = 1;
//    private const int BytesPerSecond = SampleRate * Channels * (BitsPerSample / 8);

//    public AudioHub(IMediator mediator)
//    {
//        _mediator = mediator;
//    }

//    public override Task OnConnectedAsync()
//    {
//        Console.WriteLine("connected");
//        return base.OnConnectedAsync();
//    }

//    public override Task OnDisconnectedAsync(Exception? exception)
//    {
//        // Console.WriteLine(exception.Message);
//        return base.OnDisconnectedAsync(exception);
//    }

//    public async Task SendMessage(string message)
//    {
//        Console.WriteLine($"{message}");
//    }

//    public async Task SendAudio(byte[] audioData)
//    {
//        try
//        {
//            // Process full one-second chunks
//            using var audioBuffer = new MemoryStream(audioData);
//            while (audioBuffer.Length >= BytesPerSecond)
//            {
//                byte[] oneSecondData = new byte[BytesPerSecond];
//                audioBuffer.Position = 0;
//                int bytesRead = audioBuffer.Read(oneSecondData, 0, BytesPerSecond);

//                // Create WAV file bytes from the PCM chunk
//                byte[] wavFile = CreateWavFile(oneSecondData, bytesRead);

//                // Use MediatR to forward the audio chunk
//                var result = await _mediator.Send(new ForwardAudioCommand
//                {
//                    AudioFile = wavFile,
//                    FileName = "chunk.wav"
//                });
//                if (result.IsSuccess)
//                {
//                    // send result.Content to client
//                    if (result.IsSuccess)
//                    {
//                        // send result.Content to client
//                        // Deserialize the JSON content
//                        var jsonDocument = JsonDocument.Parse(result.Content);
//                        var root = jsonDocument.RootElement;

//                        // Extract the desired key (e.g., "DisplayText")
//                        if (root.TryGetProperty("DisplayText", out var transcription))
//                        {
//                            var transcriptionText = transcription.GetString();
//                            // Send the extracted value to the client
//                            await Clients.Caller.SendAsync("ReceiveTranscription", transcriptionText);
//                        }
//                    }
//                }


//                // Remove the processed bytes from the buffer
//                byte[] remainingData = audioBuffer.ToArray();
//                int remainingLength = (int)audioBuffer.Length - BytesPerSecond;
//                audioBuffer.SetLength(0);
//                if (remainingLength > 0)
//                {
//                    audioBuffer.Write(remainingData, BytesPerSecond, remainingLength);
//                }
//            }
//        }
//        catch (Exception ex)
//        {
//            // Log the exception (using your logging framework of choice)
//            Console.Error.WriteLine($"Error in SendAudio: {ex}");
//            // Optionally, send a message back to the client or rethrow
//            throw;
//        }
//    }

//    private byte[] CreateWavFile(byte[] pcmData, int dataLength)
//    {
//        using var ms = new MemoryStream();
//        using (var writer = new BinaryWriter(ms))
//        {
//            // RIFF header
//            writer.Write(Encoding.ASCII.GetBytes("RIFF"));
//            writer.Write(36 + dataLength); // overall file size minus 8 bytes
//            writer.Write(Encoding.ASCII.GetBytes("WAVE"));

//            // fmt subchunk
//            writer.Write(Encoding.ASCII.GetBytes("fmt "));
//            writer.Write(16); // Subchunk size for PCM
//            writer.Write((short)1); // Audio format (1 = PCM)
//            writer.Write(Channels);
//            writer.Write(SampleRate);
//            int byteRate = SampleRate * Channels * BitsPerSample / 8;
//            writer.Write(byteRate);
//            short blockAlign = (short)(Channels * BitsPerSample / 8);
//            writer.Write(blockAlign);
//            writer.Write(BitsPerSample);

//            // data subchunk
//            writer.Write(Encoding.ASCII.GetBytes("data"));
//            writer.Write(dataLength);
//            writer.Write(pcmData, 0, dataLength);
//        }
//        return ms.ToArray();
//    }
//}
