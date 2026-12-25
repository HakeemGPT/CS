using UnityEngine;
using UnityEngine.SceneManagement;

// Build step 21: put this on a large trigger below the level (the fall zone).
// If the Player falls into it, the Game Over scene loads.
public class Lose : MonoBehaviour
{
    private void LoadGameOver()
    {
        AudioListener.pause = true;          // pause all sound, music included
        SceneManager.LoadScene("GameOver");
    }

    private void OnTriggerEnter2D(Collider2D other)
    {
        // Only the Player loses: falling platforms and bricks must not end the game.
        if (other.CompareTag("Player"))
        {
            LoadGameOver();
        }
    }
}
