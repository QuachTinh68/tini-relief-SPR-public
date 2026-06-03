package com.example.cuutro_backend.services.publicabout;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.cuutro_backend.dtos.publicabout.PublicAboutOverviewResponse;
import com.example.cuutro_backend.repositories.PublicAboutJdbcRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PublicAboutService {
    private static final int WORKFLOW_STEP_COUNT = 5;

    private final PublicAboutJdbcRepository publicAboutJdbcRepository;

    public PublicAboutOverviewResponse getOverview() {
        List<PublicAboutOverviewResponse.ContributionTypePoint> contributionTypes =
                publicAboutJdbcRepository.findContributionTypes();
        List<PublicAboutOverviewResponse.EcosystemRolePoint> ecosystemRoles = List.of(
                new PublicAboutOverviewResponse.EcosystemRolePoint(
                        "BENEFICIARY",
                        "Người cần hỗ trợ",
                        "Gửi yêu cầu",
                        publicAboutJdbcRepository.countBeneficiaryParticipants()
                ),
                new PublicAboutOverviewResponse.EcosystemRolePoint(
                        "DONOR",
                        "Nhà hảo tâm",
                        "Đồng hành",
                        publicAboutJdbcRepository.countDonorParticipants()
                ),
                new PublicAboutOverviewResponse.EcosystemRolePoint(
                        "VOLUNTEER",
                        "Tình nguyện viên",
                        "Xác minh & hỗ trợ",
                        publicAboutJdbcRepository.countVerifiedVolunteers()
                ),
                new PublicAboutOverviewResponse.EcosystemRolePoint(
                        "COORDINATOR",
                        "Điều phối viên",
                        "Quản lý dữ liệu",
                        publicAboutJdbcRepository.countCoordinatorParticipants()
                )
        );

        PublicAboutOverviewResponse.Metrics metrics = new PublicAboutOverviewResponse.Metrics(
                publicAboutJdbcRepository.countPrimaryContributionKinds(),
                ecosystemRoles.size(),
                WORKFLOW_STEP_COUNT
        );

        return new PublicAboutOverviewResponse(
                metrics,
                contributionTypes,
                ecosystemRoles,
                publicAboutJdbcRepository.findCampaignRoles(),
                publicAboutJdbcRepository.findPlatformStats()
        );
    }
}
