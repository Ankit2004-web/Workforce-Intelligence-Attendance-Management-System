using System.Text.Json;
using System.Text.Json.Nodes;

namespace AttendanceSystem.Helpers;

public static class SsoConfigParser
{
    public const string SettingKey = "Integration.SSO";
    public const string GoogleCallbackPath = "/auth/google/callback";
    public const string MicrosoftCallbackPath = "/auth/microsoft/callback";

    public static SsoConfig Parse(string? json)
    {
        if (string.IsNullOrWhiteSpace(json))
        {
            return SsoConfig.Empty;
        }

        try
        {
            using var doc = JsonDocument.Parse(json);
            var root = doc.RootElement;
            return new SsoConfig(
                Connected: ReadBool(root, "connected"),
                TenantId: ReadString(root, "tenantId"),
                ClientId: ReadString(root, "clientId"),
                RedirectUri: ReadString(root, "redirectUri"),
                GoogleClientId: ReadString(root, "googleClientId"),
                GoogleClientSecret: ReadString(root, "googleClientSecret"),
                MicrosoftClientSecret: ReadString(root, "microsoftClientSecret"));
        }
        catch
        {
            return SsoConfig.Empty;
        }
    }

    public static string MergeSecret(string incoming, string? existing)
    {
        var stored = Parse(existing);
        var next = Parse(incoming);
        var googleSecret = string.IsNullOrWhiteSpace(next.GoogleClientSecret)
            ? stored.GoogleClientSecret
            : next.GoogleClientSecret;
        var microsoftSecret = string.IsNullOrWhiteSpace(next.MicrosoftClientSecret)
            ? stored.MicrosoftClientSecret
            : next.MicrosoftClientSecret;

        var node = JsonNode.Parse(incoming)?.AsObject() ?? new JsonObject();
        node.Remove("googleSecretSaved");
        node.Remove("microsoftSecretSaved");
        SetSecret(node, "googleClientSecret", googleSecret);
        SetSecret(node, "microsoftClientSecret", microsoftSecret);

        return node.ToJsonString();
    }

    public static string Redact(string json)
    {
        var node = JsonNode.Parse(json)?.AsObject();
        if (node is null)
        {
            return json;
        }

        var googleSecret = node["googleClientSecret"]?.ToString();
        var microsoftSecret = node["microsoftClientSecret"]?.ToString();
        node["googleSecretSaved"] = !string.IsNullOrWhiteSpace(googleSecret);
        node["microsoftSecretSaved"] = !string.IsNullOrWhiteSpace(microsoftSecret);
        node.Remove("googleClientSecret");
        node.Remove("microsoftClientSecret");
        return node.ToJsonString();
    }

    public static string GoogleRedirectUri(string appBaseUrl)
    {
        return appBaseUrl.TrimEnd('/') + GoogleCallbackPath;
    }

    public static string MicrosoftRedirectUri(string appBaseUrl)
    {
        return appBaseUrl.TrimEnd('/') + MicrosoftCallbackPath;
    }

    private static void SetSecret(JsonObject node, string name, string? secret)
    {
        if (string.IsNullOrWhiteSpace(secret))
        {
            node.Remove(name);
        }
        else
        {
            node[name] = secret;
        }
    }

    private static string? ReadString(JsonElement root, string name)
    {
        return root.TryGetProperty(name, out var value) ? value.GetString() : null;
    }

    private static bool ReadBool(JsonElement root, string name)
    {
        return root.TryGetProperty(name, out var value)
            && value.ValueKind == JsonValueKind.True;
    }
}

public sealed record SsoConfig(
    bool Connected,
    string? TenantId,
    string? ClientId,
    string? RedirectUri,
    string? GoogleClientId,
    string? GoogleClientSecret,
    string? MicrosoftClientSecret)
{
    public static SsoConfig Empty { get; } = new(false, null, null, null, null, null, null);
}
