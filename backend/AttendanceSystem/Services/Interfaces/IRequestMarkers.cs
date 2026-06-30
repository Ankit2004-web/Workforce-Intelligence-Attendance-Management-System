using AttendanceSystem.Models.Common;
using MediatR;

namespace AttendanceSystem.Services.Interfaces;

public interface ICommand<TResponse> : IRequest<Result<TResponse>>;

public interface IQuery<TResponse> : IRequest<Result<TResponse>>;

/// <summary>
/// Marks a command that should commit changes through <see cref="Common.Behaviors.TransactionBehavior{TRequest,TResponse}"/>.
/// </summary>
public interface ITransactionalRequest;
