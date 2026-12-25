/**
   A product in a shop, with a name and a price.
*/
public class Product
{
   private String name;
   private double price;

   public Product(String name, double price)
   {
      this.name = name;
      this.price = price;
   }

   public String getName()
   {
      return name;
   }

   public double getPrice()
   {
      return price;
   }

   public void setPrice(double price)
   {
      this.price = price;
   }

   /** Describes the object's state; Java calls it automatically. */
   public String toString()
   {
      return String.format("%s at %.2f", name, price);
   }
}
