interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export const emailService = {
  getAppUrl(customUrl?: string) {
    let url = customUrl || process.env.VITE_APP_URL || process.env.APP_URL || '';
    if (url && !/^https?:\/\//i.test(url)) {
      // If the URL looks like a local address (localhost or private LAN IP), use http, otherwise default to https
      const localPattern = /^(?:localhost|127\.0\.0\.1|10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[0-1]))/i;
      const scheme = localPattern.test(url) ? 'http' : 'https';
      url = `${scheme}://${url}`;
    }
    if (!url || url.includes('votre-app.run.app')) {
      return 'https://ais-pre-7gan5voyrkavaxfnupmedd-207305638781.europe-west2.run.app';
    }
    return url;
  },

  async sendEmail(options: EmailOptions) {
    const apiKey = process.env.BREVO_API_KEY;
    const senderEmail = process.env.MAIL_SENDER_EMAIL;
    const senderName = process.env.MAIL_SENDER_NAME || 'HôteEase';

    if (!apiKey || !senderEmail) {
      console.warn('Brevo configuration missing (BREVO_API_KEY or MAIL_SENDER_EMAIL). Email notifications will be skipped.');
      return;
    }

    try {
      // Brevo expose une clé API REST (xkeysib-...) distincte des identifiants SMTP :
      // on appelle donc directement l'API transactionnelle plutôt que le relais SMTP.
      const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'accept': 'application/json',
          'content-type': 'application/json',
          'api-key': apiKey,
        },
        body: JSON.stringify({
          sender: { name: senderName, email: senderEmail },
          to: [{ email: options.to }],
          subject: options.subject,
          htmlContent: options.html,
        }),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`Brevo API error (${response.status}): ${errorBody}`);
      }

      console.log(`Email successfully sent to ${options.to}`);
    } catch (error) {
      console.error('Failed to send email via Brevo:', error);
    }
  },

  async sendReservationConfirmation(
    clientEmail: string, 
    clientName: string, 
    reservationDetails: any
  ) {
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
        <h1 style="color: #4f46e5;">Confirmation de Réservation</h1>
        <p>Bonjour <strong>${clientName}</strong>,</p>
        <p>Bonne nouvelle ! Votre réservation a été confirmée avec succès.</p>
        
        <div style="background-color: #f3f4f6; padding: 20px; rounded-radius: 10px; margin: 20px 0;">
          <h2 style="margin-top: 0; font-size: 18px;">Détails de votre séjour</h2>
          <p><strong>Hôtel :</strong> ${reservationDetails.hotel_nom}</p>
          <p><strong>Chambre :</strong> ${reservationDetails.chambre_type}</p>
          <p><strong>Arrivée :</strong> ${new Date(reservationDetails.date_arrivee).toLocaleDateString('fr-FR')}</p>
          <p><strong>Départ :</strong> ${new Date(reservationDetails.date_depart).toLocaleDateString('fr-FR')}</p>
          <p><strong>Prix Total :</strong> ${reservationDetails.prix_total} XOF</p>
        </div>

        <p>L'équipe de l'établissement vous attend avec impatience.</p>
        <p>Merci d'avoir choisi <strong>HôteEase</strong> !</p>
        
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;" />
        <p style="font-size: 12px; color: #6b7280; text-align: center;">
          Ceci est un message automatique, merci de ne pas y répondre directement.
        </p>
      </div>
    `;

    await this.sendEmail({
      to: clientEmail,
      subject: `Confirmation de votre réservation - ${reservationDetails.hotel_nom}`,
      html,
    });
  },

  async notifyManager(
    managerEmail: string, 
    managerName: string, 
    clientName: string, 
    reservationDetails: any
  ) {
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
        <h1 style="color: #4f46e5;">Nouvelle Réservation !</h1>
        <p>Bonjour <strong>${managerName}</strong>,</p>
        <p>Vous avez reçu une nouvelle réservation confirmée pour votre établissement <strong>${reservationDetails.hotel_nom}</strong>.</p>
        
        <div style="background-color: #f3f4f6; padding: 20px; rounded-radius: 10px; margin: 20px 0;">
          <h2 style="margin-top: 0; font-size: 18px;">Détails du client</h2>
          <p><strong>Client :</strong> ${clientName}</p>
          <p><strong>Chambre :</strong> ${reservationDetails.chambre_type} (N°${reservationDetails.chambre_numero})</p>
          <p><strong>Dates :</strong> Du ${new Date(reservationDetails.date_arrivee).toLocaleDateString('fr-FR')} au ${new Date(reservationDetails.date_depart).toLocaleDateString('fr-FR')}</p>
          <p><strong>Montant :</strong> ${reservationDetails.prix_total} XOF</p>
        </div>

        <p>Vous pouvez consulter les détails complets dans votre tableau de bord gérant.</p>
        
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;" />
        <p style="font-size: 12px; color: #6b7280; text-align: center;">
          Notifications HôteEase Business
        </p>
      </div>
    `;

    await this.sendEmail({
      to: managerEmail,
      subject: `Nouvelle réservation reçue - ${clientName}`,
      html,
    });
  },

  async sendWelcomeEmail(email: string, name: string) {
    const appUrl = this.getAppUrl();
    const hotelsUrl = `${appUrl.replace(/\/$/, '')}/hotels`;
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
        <h1 style="color: #4f46e5;">Bienvenue sur HôteEase !</h1>
        <p>Bonjour <strong>${name}</strong>,</p>
        <p>Nous sommes ravis de vous compter parmi nos membres. Votre compte a été créé avec succès.</p>
        <p>Découvrez dès maintenant les plus beaux établissements du Bénin et planifiez votre prochain séjour en toute sérénité.</p>
        
        <div style="margin: 30px 0; text-align: center;">
          <a href="${hotelsUrl}" target="_blank" rel="noopener noreferrer" style="background-color: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Explorer les hôtels</a>
        </div>

        <p style="font-size: 14px; color: #6b7280;">Si le bouton ne fonctionne pas, copiez-collez ce lien dans votre navigateur :</p>
        <p style="word-break: break-all;"><a href="${hotelsUrl}" target="_blank" rel="noopener noreferrer" style="color: #4f46e5;">${hotelsUrl}</a></p>

        <p>Merci de votre confiance.</p>
        <p>L'équipe <strong>HôteEase</strong></p>
      </div>
    `;

    await this.sendEmail({
      to: email,
      subject: "Bienvenue sur HôteEase !",
      html,
    });
  },

  async sendManagerWelcomeEmail(email: string, name: string) {
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #333; border: 1px solid #e5e7eb; border-radius: 16px; padding: 40px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #4f46e5; margin: 0; font-size: 28px;">Bienvenue Partenaire !</h1>
        </div>
        
        <p>Bonjour <strong>${name}</strong>,</p>
        
        <p>Nous sommes ravis de vous accueillir au sein du réseau <strong>HôteEase Partners</strong>. Votre inscription en tant que gérant d'établissement est une première étape vers une visibilité accrue et une gestion simplifiée de vos réservations.</p>
        
        <div style="background-color: #f8fafc; border-left: 4px solid #4f46e5; padding: 20px; margin: 25px 0;">
          <h2 style="font-size: 18px; color: #1e293b; margin-top: 0;">Votre Partenariat avec HôteEase</h2>
          <p style="margin-bottom: 0;">HôteEase n'est pas seulement une plateforme de réservation, c'est un partenaire de croissance pour votre établissement. Nous mettons à votre disposition des outils de Yield Management, des statistiques détaillées et une audience qualifiée.</p>
        </div>

        <h3 style="font-size: 16px; color: #1e293b;">Prochaines étapes :</h3>
        <ol style="padding-left: 20px; color: #475569;">
          <li style="margin-bottom: 10px;"><strong>Validation du profil :</strong> Notre équipe administrative examine actuellement vos documents (IFU, KYC). Vous recevrez une notification dès que votre compte sera prêt à publier des offres.</li>
          <li style="margin-bottom: 10px;"><strong>Configuration de l'hôtel :</strong> Vous pouvez déjà commencer à renseigner les détails de votre établissement et vos types de chambres.</li>
        </ol>

        <div style="margin: 40px 0; padding: 25px; background-color: #eff6ff; border-radius: 12px; text-align: center;">
          <h3 style="margin-top: 0; color: #1d4ed8; font-size: 18px;">Besoin d'assistance ?</h3>
          <p>Pour toute question sur le contrat de partenariat, les commissions ou l'utilisation de la plateforme, notre équipe dédiée est à votre écoute.</p>
          <div style="margin-top: 20px;">
            <p style="margin: 5px 0;">📧 <strong>Email :</strong> partenariat@hoteease.com</p>
            <p style="margin: 5px 0;">📞 <strong>Téléphone / WhatsApp :</strong> +229 01 41 42 92 19</p>
          </div>
        </div>

        <p style="text-align: center; color: #64748b; font-size: 14px;">Nous avons hâte de voir vos établissements sur notre plateforme !</p>
        
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;" />
        <p style="font-size: 11px; color: #94a3b8; text-align: center;">© ${new Date().getFullYear()} HôteEase. Tous droits réservés.</p>
      </div>
    `;

    await this.sendEmail({
      to: email,
      subject: "Bienvenue sur HôteEase Partners - Votre Partenariat",
      html,
    });
  },

  async sendStatusUpdateEmail(email: string, name: string, hotelName: string, status: string, customMessage?: string) {
    const statusLabels: { [key: string]: string } = {
      'confirmee': 'Confirmée',
      'annulee': 'Annulée',
      'refusee': 'Refusée',
      'terminee': 'Terminée',
      'en_attente': 'En attente'
    };

    const label = statusLabels[status] || status;
    const color = status === 'annulee' || status === 'refusee' ? '#dc2626' : (status === 'confirmee' ? '#059669' : '#4f46e5');

    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
        <h1 style="color: #4f46e5;">Mise à jour de votre réservation</h1>
        <p>Bonjour <strong>${name}</strong>,</p>
        <p>Le statut de votre réservation à l'établissement <strong>${hotelName}</strong> a été mis à jour.</p>
        
        <div style="background-color: #f3f4f6; padding: 20px; border-radius: 10px; margin: 20px 0; text-align: center;">
          <p style="margin: 0; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Nouveau Statut</p>
          <p style="margin: 10px 0 0 0; font-size: 24px; font-weight: 900; color: ${color};">${label}</p>
        </div>

        ${customMessage ? `<div style="background-color: #fee2e2; border-left: 4px solid #ef4444; padding: 15px; margin: 20px 0; color: #b91c1c; font-size: 14px;">${customMessage}</div>` : ''}

        <p>Vous pouvez consulter les détails de votre réservation dans votre espace client.</p>
        <p>Merci d'utiliser <strong>HôteEase</strong>.</p>
      </div>
    `;

    await this.sendEmail({
      to: email,
      subject: `Mise à jour réservation : ${label}`,
      html,
    });
  },

  async sendPartnerApproval(email: string, name: string) {
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 30px; border: 1px solid #e5e7eb; border-radius: 16px;">
        <h2 style="color: #4f46e5; margin-top: 0;">Félicitations ${name} !</h2>
        <p>Nous avons le plaisir de vous informer que votre compte partenaire sur <strong>HôteEase</strong> a été validé par notre équipe.</p>
        <p>Vous pouvez dès maintenant commencer à publier vos établissements et gérer vos réservations.</p>
        <div style="margin: 30px 0;">
          <a href="${this.getAppUrl()}/gerant/dashboard" style="background-color: #4f46e5; color: white; padding: 14px 28px; text-decoration: none; border-radius: 10px; font-weight: bold; display: inline-block;">Accéder à mon Dashboard</a>
        </div>
        <p style="color: #6b7280; font-size: 14px;">Si vous avez des questions, n'hésitez pas à répondre à cet email ou à contacter notre support.</p>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;" />
        <p style="color: #9ca3af; font-size: 11px; text-align: center;">© ${new Date().getFullYear()} HôteEase. Tous droits réservés.</p>
      </div>
    `;

    await this.sendEmail({
      to: email,
      subject: 'Votre compte partenaire HôteEase a été validé !',
      html
    });
  },

  async sendPartnerRejection(email: string, name: string) {
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 30px; border: 1px solid #e5e7eb; border-radius: 16px;">
        <h2 style="color: #ef4444; margin-top: 0;">Mise à jour de votre dossier</h2>
        <p>Bonjour ${name},</p>
        <p>Nous avons examiné votre demande de partenariat pour <strong>HôteEase</strong>.</p>
        <p>Malheureusement, nous ne pouvons pas valider votre compte en l'état actuel des informations fournies.</p>
        <p><strong>Raison probable :</strong> Documents illisibles, numéro IFU incorrect ou pièce d'identité expirée.</p>
        
        <div style="background-color: #fef2f2; border-left: 4px solid #ef4444; padding: 20px; margin: 25px 0; border-radius: 4px;">
          <p style="margin: 0; color: #991b1b; font-weight: bold;">Comment rectifier ?</p>
          <p style="margin: 10px 0 0 0; color: #b91c1c;">Connectez-vous à votre compte et rendez-vous dans votre <strong>Profil</strong>. Vous y trouverez une section "Vérification Rejetée" avec un bouton pour soumettre à nouveau vos documents.</p>
        </div>

        <div style="margin: 30px 0; text-align: center;">
          <a href="${this.getAppUrl()}/profile" style="background-color: #4f46e5; color: white; padding: 14px 28px; text-decoration: none; border-radius: 10px; font-weight: bold; display: inline-block;">Aller sur mon Profil</a>
        </div>

        <p style="color: #6b7280; font-size: 14px;">Si vous avez des questions, n'hésitez pas à répondre directement à cet email.</p>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;" />
        <p style="color: #9ca3af; font-size: 11px; text-align: center;">© ${new Date().getFullYear()} HôteEase. Tous droits réservés.</p>
      </div>
    `;

    await this.sendEmail({
      to: email,
      subject: 'Mise à jour concernant votre demande de partenariat HôteEase',
      html
    });
  },

  async sendPasswordResetEmail(email: string, name: string, token: string, appUrl?: string) {
    const baseUrl = this.getAppUrl(appUrl);
    const resetUrl = `${baseUrl}/reset-password?token=${token}&email=${email}`;
    
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 30px; border: 1px solid #e5e7eb; border-radius: 16px;">
        <h2 style="color: #4f46e5; margin-top: 0;">Réinitialisation de mot de passe</h2>
        <p>Bonjour ${name},</p>
        <p>Vous avez demandé la réinitialisation de votre mot de passe pour votre compte <strong>HôteEase</strong>.</p>
        <p>Cliquez sur le bouton ci-dessous pour choisir un nouveau mot de passe. Ce lien est valable pendant 1 heure.</p>
        <div style="margin: 30px 0; text-align: center;">
          <a href="${resetUrl}" style="background-color: #4f46e5; color: white; padding: 14px 28px; text-decoration: none; border-radius: 10px; font-weight: bold; display: inline-block;">Réinitialiser mon mot de passe</a>
        </div>
        <p style="color: #6b7280; font-size: 14px;">Si vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer cet email en toute sécurité.</p>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;" />
        <p style="color: #9ca3af; font-size: 11px; text-align: center;">© ${new Date().getFullYear()} HôteEase. Tous droits réservés.</p>
      </div>
    `;

    await this.sendEmail({
      to: email,
      subject: 'Réinitialisation de votre mot de passe - HôteEase',
      html
    });
  }
};
