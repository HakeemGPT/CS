import java.util.Scanner;

/**
   Keeps a list of cities in a String array and uses
   the sequential search to find one the user types.
*/
public class CitySearch
{
   public static void main(String[] args)
   {
      String[] cities = { "Jerusalem", "Ramallah", "Nablus",
                          "Hebron", "Jenin", "Bethlehem" };
      Scanner keyboard = new Scanner(System.in);

      System.out.print("City to find: ");
      String target = keyboard.nextLine();

      int pos = sequentialSearch(cities, target);
      if (pos == -1)
         System.out.println(target + " is not in the list.");
      else
         System.out.println(target + " is element " + pos +
                            " (" + cities[pos].length() + " letters).");
   }

   /**
      Searches array for value, ignoring case.
      Returns the subscript of the first match, or -1.
   */
   public static int sequentialSearch(String[] array, String value)
   {
      int index = 0;              // Subscript to examine
      int position = -1;          // -1 means "not found yet"
      boolean found = false;

      while (!found && index < array.length)
      {
         if (array[index].equalsIgnoreCase(value))   // Not ==
         {
            found = true;
            position = index;
         }
         index++;
      }
      return position;
   }
}
