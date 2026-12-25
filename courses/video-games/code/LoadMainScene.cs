using UnityEngine;
using UnityEngine.SceneManagement;

// Build step 22: put this on the Canvas of the GameOver scene.
// Connect the button's On Click event to RestartGame.
public class LoadMainScene : MonoBehaviour
{
    [SerializeField]
    private string sceneName = "Main";       // the name of your level scene

    public void RestartGame()
    {
        AudioListener.pause = false;         // the music was paused at Game Over
        SceneManager.LoadScene(sceneName);
    }
}
