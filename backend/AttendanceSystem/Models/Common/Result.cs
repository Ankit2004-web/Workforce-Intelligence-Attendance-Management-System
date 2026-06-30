namespace AttendanceSystem.Models.Common;

using System.Diagnostics.CodeAnalysis;

public interface IResult
{
    bool IsSuccess { get; }

    string? Error { get; }

    IReadOnlyList<string> Errors { get; }
}

public class Result : IResult
{
    protected Result(bool isSuccess, string? error, IReadOnlyList<string>? errors = null)
    {
        IsSuccess = isSuccess;
        Error = error;
        Errors = errors ?? (error is null ? [] : [error]);
    }

    public bool IsSuccess { get; }

    public string? Error { get; }

    public IReadOnlyList<string> Errors { get; }

    public static Result Success() => new(true, null);

    public static Result Failure(string error) => new(false, error);

    public static Result Failure(IEnumerable<string> errors)
    {
        var errorList = errors.ToList();
        return new Result(false, errorList.FirstOrDefault(), errorList);
    }
}

public class Result<T> : Result
{
    private Result(bool isSuccess, T? value, string? error, IReadOnlyList<string>? errors = null)
        : base(isSuccess, error, errors)
    {
        Value = value;
    }

    public T? Value { get; }

    [MemberNotNullWhen(true, nameof(Value))]
    public new bool IsSuccess => base.IsSuccess;

    public static Result<T> Success(T value) => new(true, value, null);

    public new static Result<T> Failure(string error) => new(false, default, error);

    public new static Result<T> Failure(IEnumerable<string> errors)
    {
        var errorList = errors.ToList();
        return new Result<T>(false, default, errorList.FirstOrDefault(), errorList);
    }
}
