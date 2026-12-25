/**
   Passes Product objects to methods and returns
   Product objects from methods.
*/
public class ProductDemo
{
   public static void main(String[] args)
   {
      Product tea = new Product("Tea", 12.5);
      Product rice = new Product("Rice", 30.0);
      System.out.println(tea);                       // Calls toString

      applyDiscount(rice, 10);                       // Changes rice itself
      System.out.println("After discount: " + rice);

      Product cheap = cheaper(tea, rice);            // A reference to tea
      System.out.println("Cheaper: " + cheap.getName());
      System.out.println(cheap == tea);

      Product pack = bulk(tea, 3);                   // A brand-new object
      System.out.println(pack);
      System.out.println(tea);                       // Unchanged
   }

   /** Lowers p's price by percent. p refers to the caller's object. */
   public static void applyDiscount(Product p, double percent)
   {
      p.setPrice(p.getPrice() * (1 - percent / 100.0));
   }

   /** Returns a reference to whichever product is cheaper. */
   public static Product cheaper(Product a, Product b)
   {
      if (a.getPrice() <= b.getPrice())
         return a;
      else
         return b;
   }

   /** Creates and returns a new product: a pack of n items. */
   public static Product bulk(Product p, int n)
   {
      return new Product(p.getName() + " x" + n, p.getPrice() * n);
   }
}
