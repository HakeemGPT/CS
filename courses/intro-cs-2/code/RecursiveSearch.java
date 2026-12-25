/**
   A recursive binary search.
*/
public class RecursiveSearch
{
   public static void main(String[] args)
   {
      int[] values = { 3, 8, 12, 17, 25, 31, 44, 50, 62 };   // Sorted
      System.out.println(binarySearch(values, 0, values.length - 1, 31));
      System.out.println(binarySearch(values, 0, values.length - 1, 9));
   }

   public static int binarySearch(int[] array, int first,
                                  int last, int value)
   {
      if (first > last)
         return -1;                                    // Not found
      int middle = (first + last) / 2;
      if (array[middle] == value)
         return middle;                                // Found
      else if (array[middle] < value)
         return binarySearch(array, middle + 1, last, value);
      else
         return binarySearch(array, first, middle - 1, value);
   }
}
