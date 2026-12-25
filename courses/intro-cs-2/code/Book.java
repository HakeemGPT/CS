/**
   A book has a price. In this example, books are not taxed.
*/
public class Book implements Priced
{
   private String title;
   private double cost;

   public Book(String title, double cost)
   {
      this.title = title;
      this.cost = cost;
   }

   @Override
   public double price()
   {
      return cost;
   }

   @Override
   public double priceWithTax()                       // Overrides the default
   {
      return cost;
   }
}
