var passwords = new (string Password, string User)[]
{
    ("Admin@123", "admin"),
    ("Hr@123", "hr"),
    ("Manager@123", "manager"),
    ("Employee@123", "employee"),
};

foreach (var (password, user) in passwords)
{
    Console.WriteLine($"{user}: {BCrypt.Net.BCrypt.HashPassword(password)}");
}
