$body = @{
    username = "AgentTest"
    email = "sanskrutisarvankar@gmail.com"
    password = "password"
} | ConvertTo-Json

$response = Invoke-RestMethod -Method Post -Uri "http://localhost:8080/api/auth/register" -ContentType "application/json" -Body $body
Write-Output "User created:"
$response | ConvertTo-Json

$userId = $response.id

$habitBody = @{
    name = "TestEmailHabit"
    reminderTime = (Get-Date).AddMinutes(2).ToString("HH:mm")
    windowDuration = 120
} | ConvertTo-Json

$habitResponse = Invoke-RestMethod -Method Post -Uri "http://localhost:8080/api/habits/user/$userId" -ContentType "application/json" -Body $habitBody
Write-Output "Habit created:"
$habitResponse | ConvertTo-Json
