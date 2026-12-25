import java.util.Scanner;

/**
   Sorts an array with the selection sort, then finds
   values in it with the binary search.
*/
public class SortAndSearch
{
   public static void main(String[] args)
   {
      int[] codes = { 42, 17, 88, 5, 63, 29, 71, 11 };
      Scanner keyboard = new Scanner(System.in);

      selectionSort(codes);                  // Binary search needs sorted data
      for (int c : codes)
         System.out.print(c + " ");
      System.out.println();

      System.out.print("Code to find: ");
      int target = keyboard.nextInt();
      int pos = binarySearch(codes, target);
      if (pos == -1)
         System.out.println(target + " was not found.");
      else
         System.out.println(target + " is at subscript " + pos);
   }

   /** Sorts array into ascending order. */
   public static void selectionSort(int[] array)
   {
      for (int start = 0; start < array.length - 1; start++)
      {
         // Find the smallest value from start to the end.
         int minIndex = start;
         for (int index = start + 1; index < array.length; index++)
            if (array[index] < array[minIndex])
               minIndex = index;

         // Swap it into position start.
         int temp = array[minIndex];
         array[minIndex] = array[start];
         array[start] = temp;
      }
   }

   /**
      Searches a SORTED array for value.
      Returns its subscript, or -1 if it is not there.
   */
   public static int binarySearch(int[] array, int value)
   {
      int first = 0;                      // First element still in play
      int last = array.length - 1;        // Last element still in play

      while (first <= last)
      {
         int middle = (first + last) / 2;
         if (array[middle] == value)
            return middle;                 // Found it
         else if (array[middle] > value)
            last = middle - 1;             // Keep the lower half
         else
            first = middle + 1;            // Keep the upper half
      }
      return -1;                           // Nothing left to search
   }
}
