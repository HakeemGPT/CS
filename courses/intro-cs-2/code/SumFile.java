import java.io.File;
import java.io.FileNotFoundException;
import java.io.PrintWriter;
import java.util.InputMismatchException;
import java.util.Scanner;

/**
   Totals the whole numbers in a file, with two catch clauses
   and a finally clause.
*/
public class SumFile
{
   public static void main(String[] args) throws FileNotFoundException
   {
      PrintWriter out = new PrintWriter("prices.txt");   // Make a test file
      out.println(12);
      out.println(7);
      out.println("ten");
      out.close();

      System.out.println(total("prices.txt"));
      System.out.println(total("missing.txt"));
   }

   public static int total(String name)
   {
      int sum = 0;
      Scanner in = null;
      try
      {
         in = new Scanner(new File(name));     // FileNotFoundException?
         while (in.hasNext())
            sum += in.nextInt();               // InputMismatchException?
      }
      catch (FileNotFoundException e)
      {
         System.out.println("No file named " + name);
      }
      catch (InputMismatchException e)
      {
         System.out.println("Bad data after " + sum);
      }
      finally                                  // Runs in every case
      {
         if (in != null)
            in.close();
         System.out.println("Finished " + name);
      }
      return sum;
   }
}
