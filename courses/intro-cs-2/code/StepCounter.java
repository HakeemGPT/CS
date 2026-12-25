import java.util.Scanner;

/**
   Reads a number of days chosen by the user, stores each
   day's step count in an array, and passes the array to
   methods that fill it, display it and double it.
*/
public class StepCounter
{
   public static void main(String[] args)
   {
      Scanner keyboard = new Scanner(System.in);

      System.out.print("How many days? ");
      int days = keyboard.nextInt();
      int[] steps = new int[days];        // The user chooses the size

      getSteps(steps, keyboard);          // Pass the whole array
      showSteps(steps);

      doubleAll(steps);                   // The method changes the original
      System.out.println("After doubling:");
      showSteps(steps);
   }

   /** Asks the user for a value for each element. */
   public static void getSteps(int[] array, Scanner keyboard)
   {
      for (int i = 0; i < array.length; i++)
      {
         System.out.print("Steps on day " + (i + 1) + ": ");
         array[i] = keyboard.nextInt();
      }
   }

   /** Displays every element on one line. */
   public static void showSteps(int[] array)
   {
      for (int value : array)             // Enhanced for loop: read only
         System.out.print(value + " ");
      System.out.println();
   }

   /** Doubles every element. Needs subscripts, so not an enhanced for. */
   public static void doubleAll(int[] array)
   {
      for (int i = 0; i < array.length; i++)
         array[i] = array[i] * 2;
   }
}
