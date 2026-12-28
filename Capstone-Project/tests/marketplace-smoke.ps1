param([string]$Base = 'http://localhost:18080/api')
$ErrorActionPreference = 'Stop'
function Invoke-MarketApi($Path, $Method = 'GET', $Body = $null, $Token = '') {
  $headers = @{}
  if ($Token) { $headers.Authorization = "Bearer $Token" }
  $argsMap = @{ Uri = "$Base$Path"; Method = $Method; Headers = $headers }
  if ($null -ne $Body) { $argsMap.ContentType = 'application/json'; $argsMap.Body = ($Body | ConvertTo-Json -Depth 8) }
  Invoke-RestMethod @argsMap
}
$suffix = [guid]::NewGuid().ToString('N').Substring(0,10)
$farmer = Invoke-MarketApi '/auth/register' 'POST' @{name='Test Farm'; email="farmer-$suffix@example.com"; password='TestPass123!'; role='FARMER';termsVersion='1.0'}
$buyer = Invoke-MarketApi '/auth/register' 'POST' @{name='Test Retailer'; email="buyer-$suffix@example.com"; password='TestPass123!'; role='RETAILER';termsVersion='1.0'}
$customer = Invoke-MarketApi '/auth/register' 'POST' @{name='Test Customer'; email="customer-$suffix@example.com"; password='TestPass123!'; role='CUSTOMER';termsVersion='1.0'}
$wholesaler = Invoke-MarketApi '/auth/register' 'POST' @{name='Test Wholesaler'; email="wholesale-$suffix@example.com"; password='TestPass123!'; role='WHOLESALER';termsVersion='1.0'}
if ($customer.user.role -ne 'CUSTOMER' -or $wholesaler.user.role -ne 'WHOLESALER') { throw 'Buyer role registration failed' }
$login = Invoke-MarketApi '/auth/login' 'POST' @{email="buyer-$suffix@example.com"; password='TestPass123!'}
if (!$login.token) { throw 'Login did not return a token' }
$profile = Invoke-MarketApi '/me' 'PATCH' @{name='Test Farm';bio='Organic rice farm'} $farmer.token
$product = Invoke-MarketApi '/products' 'POST' @{name='Organic test rice';category='Rice';price=80;unit='kg';stock=100;organic=$true;active=$true} $farmer.token
if ($product.stock -ne 100) { throw 'Listing stock incorrect' }
$matches = @(Invoke-MarketApi '/products?q=rice&category=Rice&organic=true')
if (!($matches | Where-Object { $_.id -eq $product.id })) { throw 'Search and filtering failed' }
$order = Invoke-MarketApi '/orders' 'POST' @{address='Test address 571401';items=@(@{productId=$product.id;quantity=50})} $buyer.token
$payment = Invoke-MarketApi '/payments/checkout' 'POST' @{orderCode=$order.id} $buyer.token
if ($payment.status -ne 'PAID') { throw 'Demo payment failed' }
$tracked = Invoke-MarketApi "/orders/$($order.id)" 'GET' $null $buyer.token
if ($tracked.status -ne 'CONFIRMED' -or $tracked.total -ne 4000) { throw 'Order confirmation incorrect' }
$stage = Invoke-MarketApi "/orders/$($order.id)/fulfillment" 'PATCH' @{status='PACKING'} $farmer.token
$dashboard = Invoke-MarketApi '/me/dashboard' 'GET' $null $farmer.token
if ($dashboard.totals.revenue -ne 4000 -or $dashboard.products[0].stock -ne 50) { throw 'Dashboard totals or stock incorrect' }
$csv = Invoke-WebRequest -Uri "$Base/me/reports/sales.csv" -Headers @{Authorization="Bearer $($farmer.token)"}
if (!$csv.Content.Contains('Revenue INR')) { throw 'CSV export failed' }
try { Invoke-MarketApi "/orders/$($order.id)" 'GET' $null $farmer.token | Out-Null } catch { throw 'Farmer could not access own fulfillment' }
$notifications = @()
for ($i=0; $i -lt 15 -and $notifications.Count -eq 0; $i++) {
  Start-Sleep -Seconds 1
  $notifications = @(Invoke-MarketApi '/notifications' 'GET' $null $buyer.token)
}
if ($notifications.Count -eq 0) { throw 'Order notification was not delivered' }
$edit = @{name='Organic test rice';category='Rice';price=81;unit='kg';stock=55;organic=$true;active=$true;expectedStock=100}
$conflict = $false
try { Invoke-MarketApi "/products/$($product.id)" 'PATCH' $edit $farmer.token | Out-Null }
catch { if ($_.Exception.Response.StatusCode.value__ -eq 409) { $conflict=$true } else { throw } }
if (!$conflict) { throw 'Stale inventory update was not rejected' }
$edit.expectedStock = 50
$updated = Invoke-MarketApi "/products/$($product.id)" 'PATCH' $edit $farmer.token
if ($updated.stock -ne 55 -or $updated.price -ne 81) { throw 'Listing update failed' }
Write-Output 'Registration, login, profile, listing, stock, demo payment, tracking, fulfillment, dashboard and CSV passed.'

