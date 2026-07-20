<?php
declare(strict_types=1);

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

// Chemins vers PHPMailer — inchangés, à condition que le dossier
// PHPMailer-master soit bien dans le même répertoire que ce fichier
// (donc dans htdocs/<ton-projet>/PHPMailer-master/...)
require __DIR__ . '/PHPMailer-master/src/Exception.php';
require __DIR__ . '/PHPMailer-master/src/PHPMailer.php';
require __DIR__ . '/PHPMailer-master/src/SMTP.php';

header('Content-Type: application/json; charset=utf-8');

class ContactMailer
{
    private PHPMailer $mailer;
    private array $data;
    private array $smtp;

    // Champs du formulaire de contact RAYAN Paysage (voir index.html #contact-form).
    // 'whatsapp' est facultatif, tous les autres sont requis.
    private const CHAMPS_REQUIS = ['nom', 'prenom', 'telephone', 'email', 'ville', 'service', 'message'];

    public function __construct(array $post, array $smtpConfig)
    {
        $this->mailer = new PHPMailer(true);
        $this->smtp = $smtpConfig;

        $this->data = [
            'nom'       => htmlspecialchars(trim($post['nom'] ?? ''), ENT_QUOTES, 'UTF-8'),
            'prenom'    => htmlspecialchars(trim($post['prenom'] ?? ''), ENT_QUOTES, 'UTF-8'),
            'telephone' => htmlspecialchars(trim($post['telephone'] ?? ''), ENT_QUOTES, 'UTF-8'),
            'whatsapp'  => htmlspecialchars(trim($post['whatsapp'] ?? ''), ENT_QUOTES, 'UTF-8'),
            'email'     => htmlspecialchars(trim($post['email'] ?? ''), ENT_QUOTES, 'UTF-8'),
            'ville'     => htmlspecialchars(trim($post['ville'] ?? ''), ENT_QUOTES, 'UTF-8'),
            'service'   => htmlspecialchars(trim($post['service'] ?? ''), ENT_QUOTES, 'UTF-8'),
            'message'   => htmlspecialchars(trim($post['message'] ?? ''), ENT_QUOTES, 'UTF-8'),
        ];
    }

    private function isValid(): bool
    {
        foreach (self::CHAMPS_REQUIS as $champ) {
            if ($this->data[$champ] === '') {
                return false;
            }
        }

        return (bool) filter_var($this->data['email'], FILTER_VALIDATE_EMAIL);
    }

    private function setup(): void
    {
        $this->mailer->isSMTP();
        $this->mailer->Host       = $this->smtp['host'];
        $this->mailer->SMTPAuth   = true;
        $this->mailer->Username   = $this->smtp['user'];
        $this->mailer->Password   = $this->smtp['pass'];
        $this->mailer->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
        $this->mailer->Port       = $this->smtp['port'];
        $this->mailer->CharSet    = 'UTF-8';
    }

    private function buildMessage(): string
    {
        $nom       = $this->data['nom'];
        $prenom    = $this->data['prenom'];
        $telephone = $this->data['telephone'];
        $whatsapp  = $this->data['whatsapp'];
        $email     = $this->data['email'];
        $ville     = $this->data['ville'];
        $service   = $this->data['service'];
        $message   = nl2br($this->data['message']);

        $ligneWhatsapp = $whatsapp !== ''
            ? "<p><strong>WhatsApp :</strong> {$whatsapp}</p>"
            : '';

        return <<<HTML
        <h2>Nouvelle demande de devis — RAYAN Paysage</h2>
        <p><strong>Nom :</strong> {$prenom} {$nom}</p>
        <p><strong>Téléphone :</strong> {$telephone}</p>
        {$ligneWhatsapp}
        <p><strong>Email :</strong> {$email}</p>
        <p><strong>Ville :</strong> {$ville}</p>
        <p><strong>Service demandé :</strong> {$service}</p>
        <p><strong>Message :</strong></p>
        <p>{$message}</p>
        HTML;
    }

    public function send(): array
    {
        if (!$this->isValid()) {
            return [
                'success' => false,
                'message' => 'Veuillez remplir correctement tous les champs obligatoires (nom, prénom, téléphone, email valide, ville, service, message).',
            ];
        }

        try {
            $this->setup();

            $nomComplet = trim($this->data['prenom'] . ' ' . $this->data['nom']);

            $this->mailer->setFrom($this->smtp['user'], 'RAYAN Paysage — Site web');
            $this->mailer->addAddress($this->smtp['to'] ?? $this->smtp['user']);
            $this->mailer->addReplyTo($this->data['email'], $nomComplet);

            $this->mailer->isHTML(true);
            $this->mailer->Subject = 'Demande de devis — ' . $this->data['service'] . ' — ' . $nomComplet;
            $this->mailer->Body    = $this->buildMessage();
            $this->mailer->AltBody = strip_tags(str_replace('<br>', "\n", $this->buildMessage()));

            $this->mailer->send();

            return [
                'success' => true,
                'message' => 'Merci ! Votre demande a bien été envoyée, nous revenons vers vous sous 24h.',
            ];
        } catch (Exception $e) {
            return [
                'success' => false,
                'message' => 'Erreur d\'envoi : ' . $this->mailer->ErrorInfo,
            ];
        }
    }
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Méthode non autorisée.']);
    exit;
}

$smtpConfig = require __DIR__ . '/mail-config.php';

$mailer = new ContactMailer($_POST, $smtpConfig);
echo json_encode($mailer->send());