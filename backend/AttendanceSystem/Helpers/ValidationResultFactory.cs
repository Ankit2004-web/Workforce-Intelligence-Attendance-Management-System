using AttendanceSystem.Models.Common;

namespace AttendanceSystem.Helpers;

internal static class ValidationResultFactory
{
    public static TResponse CreateFailure<TResponse>(IReadOnlyList<string> errors)
    {
        if (typeof(TResponse) == typeof(Result))
        {
            return (TResponse)(object)Result.Failure(errors);
        }

        if (typeof(TResponse).IsGenericType
            && typeof(TResponse).GetGenericTypeDefinition() == typeof(Result<>))
        {
            var valueType = typeof(TResponse).GetGenericArguments()[0];
            var method = typeof(ValidationResultFactory)
                .GetMethod(nameof(CreateTypedFailure), System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Static)!
                .MakeGenericMethod(valueType);

            return (TResponse)method.Invoke(null, [errors])!;
        }

        throw new InvalidOperationException($"Cannot create validation failure for type {typeof(TResponse).Name}.");
    }

    private static Result<T> CreateTypedFailure<T>(IReadOnlyList<string> errors)
    {
        return Result<T>.Failure(errors);
    }
}
