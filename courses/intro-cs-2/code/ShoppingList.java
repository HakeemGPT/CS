import java.util.ArrayList;   // Needed for ArrayList

/**
   Demonstrates command-line arguments, a varargs
   method, and the main ArrayList methods.
*/
public class ShoppingList
{
   public static void main(String[] args)
   {
      // Command-line arguments arrive in the args array.
      System.out.println("Arguments: " + args.length);

      ArrayList<String> list = new ArrayList<>();   // Diamond operator
      list.add("bread");
      list.add("milk");
      list.add("eggs");
      System.out.println(list + " size " + list.size());

      list.add(1, "rice");          // Insert: later items move up
      list.set(3, "olive oil");     // Replace the item at index 3
      String gone = list.remove(0); // Remove: later items move down
      System.out.println("Removed " + gone + ": " + list);

      for (int i = 0; i < list.size(); i++)
         System.out.println((i + 1) + ". " + list.get(i));

      System.out.println(total(2.5, 4.0, 1.25));
      System.out.println(total());
   }

   /** Varargs: prices is an array of however many values were passed. */
   public static double total(double... prices)
   {
      double sum = 0.0;
      for (double p : prices)
         sum += p;
      return sum;
   }
}
