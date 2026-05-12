import { test, expect } from '@playwright/test';

test.describe('Testes de Desconto - UC001', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3000'); 
  });

  test('deve calcular o total cheio quando não informa cupom', async ({ page }) => {
    await page.locator('#preco').fill('150.00');
    await page.locator('#quantidade').fill('2');
    await page.locator('#btn-calcular').click();
    
    await expect(page.locator('#resultado-total')).toHaveText('R$ 300,00');
  });

  test('aplica desconto corretamente com cupom válido de 10%', async ({ page }) => {
    await page.locator('#preco').fill('100.00');
    await page.locator('#quantidade').fill('1');
    await page.locator('#cupom').fill('DESC10');
    
    await page.locator('#btn-calcular').click();
    
    await expect(page.locator('#resultado-total')).toHaveText('R$ 90,00');
  });

  test('mostra erro se o cupom for inválido ou não existir', async ({ page }) => {
    await page.locator('#preco').fill('120.50');
    await page.locator('#quantidade').fill('1');
    await page.locator('#cupom').fill('CUPOM_INVENTADO');
    await page.locator('#btn-calcular').click();
    
    const erro = page.locator('#mensagem-erro');
    await expect(erro).toBeVisible();
    await expect(erro).toContainText('inválido');
  });

  test('rejeita cupom que já passou da validade', async ({ page }) => {
    await page.locator('#preco').fill('250.00');
    await page.locator('#quantidade').fill('1');
    await page.locator('#cupom').fill('PROMO_VELHA'); 
    await page.locator('#btn-calcular').click();
    
    await expect(page.locator('#mensagem-erro')).toContainText('expirado');
  });

  test('não deixa colocar preço negativo', async ({ page }) => {
    await page.locator('#preco').fill('-15.00');
    await page.locator('#quantidade').fill('2');
    await page.locator('#btn-calcular').click();
    
    await expect(page.locator('#mensagem-erro')).toContainText('não pode ser negativo');
  });

  test('não permite calcular com quantidade zerada', async ({ page }) => {
    await page.locator('#preco').fill('50.00');
    await page.locator('#quantidade').fill('0');
    await page.locator('#btn-calcular').click();
    
    await expect(page.locator('#mensagem-erro')).toContainText('maior que zero');
  });

  test('não permite quantidade negativa', async ({ page }) => {
    await page.locator('#preco').fill('80.00');
    await page.locator('#quantidade').fill('-5');
    await page.locator('#btn-calcular').click();
    
    await expect(page.locator('#mensagem-erro')).toBeVisible();
  });

  test('exibe erro nos campos obrigatórios ao tentar enviar em branco', async ({ page }) => {
    await page.locator('#btn-calcular').click();
    
    await expect(page.locator('#erro-preco')).toBeVisible();
    await expect(page.locator('#erro-quantidade')).toBeVisible();
  });

  test('calcula certinho se o produto for brinde (R$ 0,00)', async ({ page }) => {
    await page.locator('#preco').fill('0.00');
    await page.locator('#quantidade').fill('3');
    await page.locator('#btn-calcular').click();
    
    await expect(page.locator('#resultado-total')).toHaveText('R$ 0,00');
  });

  test('cupom com valor maior que a compra não deve deixar o total negativo', async ({ page }) => {
    await page.locator('#preco').fill('30.00');
    await page.locator('#quantidade').fill('1');
    await page.locator('#cupom').fill('DESC100'); 
    await page.locator('#btn-calcular').click();
    
    await expect(page.locator('#resultado-total')).toHaveText('R$ 0,00');
  });

  test('trata caracteres inválidos nos campos numéricos', async ({ page }) => {
    await page.locator('#preco').fill('abcde');
    await page.locator('#quantidade').fill('@#$');
    await page.locator('#btn-calcular').click();
    
    await expect(page.locator('#resultado-total')).toBeHidden();
  });

});