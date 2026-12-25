/**
   Converting text to numbers, and recovering when a value is not a number.
*/
public class ParseDemo
{
   public static void main(String[] args)
   {
      String[] entries = { "72", "abc", "90", "" };
      int total = 0;

      for (String s : entries)
      {
         try
         {
            int n = Integer.parseInt(s);       // May throw an exception
            total += n;
            System.out.println("Added " + n);
         }
         catch (NumberFormatException e)       // Handles that exception
         {
            System.out.println("Skipped: " + e.getMessage());
         }
      }
      System.out.println("Total: " + total);
   }
}
