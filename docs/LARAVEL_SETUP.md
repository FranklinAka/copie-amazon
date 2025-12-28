# Mise en place Back‑Office (Laravel 11)

Ce guide liste les commandes et fichiers à créer côté serveur pour obtenir l’admin `/admin` et l’API `/api/admin`.

## Prérequis

- PHP 8.2+, Composer, MySQL 8, Nginx + PHP‑FPM

## 1) Créer le projet

```bash
composer create-project laravel/laravel backoffice
cd backoffice
cp .env.example .env
php artisan key:generate
```

Configurer `.env` (DB_*, APP_URL, LOG_CHANNEL=daily, APP_DEBUG=false en prod).

## 2) Packages

```bash
composer require laravel/sanctum spatie/laravel-permission barryvdh/laravel-dompdf maatwebsite/excel spatie/laravel-activitylog intervention/image
php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"
php artisan migrate
```

## 3) Routes

`routes/web.php`
```php
Route::prefix('admin')->middleware(['auth','verified','is_admin'])->group(function(){
    Route::view('/', 'admin.dashboard')->name('admin.dashboard');
    Route::resource('products', App\Http\Controllers\Admin\ProductController::class);
});
```

`routes/api.php`
```php
Route::prefix('admin')->group(function(){
    Route::post('login', [App\Http\Controllers\Api\Admin\AuthController::class,'login']);
    Route::middleware('auth:sanctum')->group(function(){
        Route::apiResource('products', App\Http\Controllers\Api\Admin\ProductApiController::class);
        Route::post('products/{id}/stock', [App\Http\Controllers\Api\Admin\ProductApiController::class,'adjustStock']);
        Route::get('orders', [App\Http\Controllers\Api\Admin\OrderApiController::class,'index']);
        Route::get('orders/{id}', [App\Http\Controllers\Api\Admin\OrderApiController::class,'show']);
        Route::patch('orders/{id}/status', [App\Http\Controllers\Api\Admin\OrderApiController::class,'updateStatus']);
        Route::post('orders/{id}/invoice', [App\Http\Controllers\Api\Admin\OrderApiController::class,'invoice']);
    });
});
```

## 4) Migrations (extraits)

```bash
php artisan make:model Product -m
```

`database/migrations/*_create_products_table.php`
```php
Schema::create('products', function (Blueprint $table) {
  $table->id();
  $table->string('sku')->unique();
  $table->string('title');
  $table->string('slug')->unique();
  $table->text('description')->nullable();
  $table->unsignedBigInteger('price_ht'); // en FCFA
  $table->unsignedInteger('tva_rate')->default(0);
  $table->integer('stock')->default(0);
  $table->integer('stock_alert_threshold')->default(0);
  $table->string('status')->default('active');
  $table->timestamps();
});
```

## 5) Contrôleurs (extraits)

`app/Http/Controllers/Api/Admin/ProductApiController.php` (CRUD basique avec validation)

`app/Http/Controllers/Admin/ProductController.php` (vues Blade index/create/edit)

## 6) Import produits

```bash
php artisan make:command ImportProducts
```

`app/Console/Commands/ImportProducts.php` (lit `storage/app/import/products.json`, insère/maj `products`)

## 7) Admin Blade

- `resources/views/admin/products/index.blade.php` : liste/pagination/recherche/actions
- `resources/views/admin/products/create.blade.php` : formulaire
- `resources/views/admin/products/edit.blade.php` : formulaire
- `resources/views/admin/pdf/invoice.blade.php` : gabarit PDF

## 8) Sécurité

- Sanctum pour tokens API
- spatie/permission pour rôles/permissions
- Middleware `is_admin`
- Headers de sécurité et noindex (voir `docs/nginx.example.conf`)

## 9) Nginx

Voir `docs/nginx.example.conf` pour un vhost complet.
