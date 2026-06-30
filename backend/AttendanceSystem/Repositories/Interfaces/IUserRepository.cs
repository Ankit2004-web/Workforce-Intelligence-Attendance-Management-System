using AttendanceSystem.Models.Entities;

namespace AttendanceSystem.Repositories.Interfaces;

public interface IUserRepository : IRepository<User>
{
    Task<User?> GetByPublicIdAsync(Guid publicId, CancellationToken cancellationToken = default);

    Task<User?> GetByEmailAsync(string email, CancellationToken cancellationToken = default);

    Task<User?> GetByUsernameAsync(string username, CancellationToken cancellationToken = default);

    Task<User?> GetWithRolesAsync(long id, CancellationToken cancellationToken = default);

    Task<User?> GetForLoginAsync(string identifier, CancellationToken cancellationToken = default);
}
