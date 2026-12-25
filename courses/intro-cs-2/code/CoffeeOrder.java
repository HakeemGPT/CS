/**
   Demonstrates an enumerated type: its methods,
   a switch on its constants, and values().
*/
public class CoffeeOrder
{
   // Declared inside the class, outside any method.
   enum Size { SMALL, MEDIUM, LARGE }

   public static void main(String[] args)
   {
      Size mine = Size.MEDIUM;                        // Fully qualified name
      System.out.println(mine);                       // toString: MEDIUM
      System.out.println(mine.ordinal());             // Position: 1
      System.out.println(Size.LARGE.ordinal());
      System.out.println(mine.compareTo(Size.SMALL) > 0);
      System.out.println(mine.equals(Size.MEDIUM));

      for (Size s : Size.values())                    // Every constant, in order
         System.out.println(s + " costs " + price(s));
   }

   /** Returns the price of a size. */
   public static double price(Size s)
   {
      switch (s)
      {
         case SMALL:                 // In a case label: no "Size."
            return 8.0;
         case MEDIUM:
            return 9.5;
         default:
            return 11.0;
      }
   }
}
