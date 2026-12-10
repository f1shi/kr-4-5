package main

import "fmt"

// calculateOrderTotal считает заказ в рублях. Некорректные данные дают 0.
func calculateOrderTotal(price int, quantity int) int {
	if price < 0 || quantity <= 0 {
		return 0
	}
	return price * quantity
}

// getProductStatus определяет наличие одежды по количеству на складе.
func getProductStatus(stock int) string {
	if stock <= 0 {
		return "Нет в наличии"
	}
	if stock <= 3 {
		return "Осталось мало"
	}
	return "В наличии"
}

func main() {
	fmt.Printf("Две футболки: %d руб.\n", calculateOrderTotal(1490, 2))
	fmt.Println("Рубашка:", getProductStatus(8))
	fmt.Println("Пальто:", getProductStatus(2))
	fmt.Println("Лонгслив:", getProductStatus(0))
}
