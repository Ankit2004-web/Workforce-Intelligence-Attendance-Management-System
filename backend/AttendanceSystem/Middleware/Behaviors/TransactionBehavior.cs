using AttendanceSystem.Services.Interfaces;
using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Models.Common;
using MediatR;
using Microsoft.Extensions.Logging;

namespace AttendanceSystem.Middleware.Behaviors;

/// <summary>
/// Commits unit-of-work changes after successful transactional commands.
/// </summary>
public sealed class TransactionBehavior<TRequest, TResponse>(
    IUnitOfWork unitOfWork,
    ILogger<TransactionBehavior<TRequest, TResponse>> logger)
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : notnull
{
    public async Task<TResponse> Handle(
        TRequest request,
        RequestHandlerDelegate<TResponse> next,
        CancellationToken cancellationToken)
    {
        if (request is not ITransactionalRequest)
        {
            return await next();
        }

        logger.LogDebug("Starting transactional pipeline for {RequestName}", typeof(TRequest).Name);

        var response = await next();

        if (IsSuccessfulResult(response))
        {
            await unitOfWork.SaveChangesAsync(cancellationToken);
            logger.LogDebug("Committed changes for {RequestName}", typeof(TRequest).Name);
        }

        return response;
    }

    private static bool IsSuccessfulResult(TResponse response)
    {
        return response switch
        {
            Models.Common.IResult { IsSuccess: true } => true,
            _ => false
        };
    }
}
