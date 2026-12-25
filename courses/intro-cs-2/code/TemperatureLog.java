import java.util.Scanner;

/**
   Reads a week of daily temperatures into an array,
   then displays them with their day numbers.
*/
public class TemperatureLog
{
   public static void main(String[] args)
   {
      final int DAYS = 7;                        // Size of the array
      double[] temps = new double[DAYS];         // One element per day
      Scanner keyboard = new Scanner(System.in);

      // Fill the array: subscripts 0 through DAYS - 1.
      for (int day = 0; day < DAYS; day++)
      {
         System.out.print("Temperature on day " + (day + 1) + ": ");
         temps[day] = keyboard.nextDouble();
      }

      // Display the array.
      System.out.println("You entered:");
      for (int day = 0; day < DAYS; day++)
         System.out.println("Day " + (day + 1) + ": " + temps[day]);
   }
}
