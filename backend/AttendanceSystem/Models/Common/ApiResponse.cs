namespace AttendanceSystem.Models.Common;

/// <summary>
/// Uniform API envelope. Controllers in the API layer will map from <see cref="Result{T}"/>.
/// </summary>
public class ApiResponse<T>
{
    public bool Success { get; init; }

    public T? Data { get; init; }

    public string? Message { get; init; }

    public IReadOnlyList<string> Errors { get; init; } = [];//Stores error messages.

    public static ApiResponse<T> Ok(T data, string? message = null)
    {
        return new ApiResponse<T>
        {
            Success = true,
            Data = data,
            Message = message
        };
    }

    public static ApiResponse<T> Fail(string error)
    {
        return new ApiResponse<T>
        {
            Success = false,
            Message = error,
            Errors = [error]
        };
    }

    public static ApiResponse<T> Fail(IEnumerable<string> errors)
    {
        var errorList = errors.ToList();
        return new ApiResponse<T>
        {
            Success = false,
            Message = errorList.FirstOrDefault(),
            Errors = errorList
        };
    }

    public static ApiResponse<T> FromResult(Result<T> result, string? successMessage = null)
    {
        if (result.IsSuccess)
        {
            return Ok(result.Value!, successMessage);
        }

        return Fail(result.Errors);
    }
}

public class ApiResponse : ApiResponse<object>
{
    public static ApiResponse Ok(string? message = null)
    {
        return new ApiResponse
        {
            Success = true,
            Message = message
        };
    }

    public new static ApiResponse Fail(string error)
    {
        return new ApiResponse
        {
            Success = false,
            Message = error,
            Errors = [error]
        };
    }

    public static ApiResponse FromResult(Result result, string? successMessage = null)
    {
        if (result.IsSuccess)
        {
            return Ok(successMessage);
        }

        return new ApiResponse
        {
            Success = false,
            Message = result.Errors.FirstOrDefault(),
            Errors = result.Errors
        };
    }
}
